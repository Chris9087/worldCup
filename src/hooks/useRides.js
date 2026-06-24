import { useState, useEffect } from "react";
import {
  collection, query, where, onSnapshot,
  doc, runTransaction, serverTimestamp,
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { db, auth } from "../lib/firebase";

export function useRides(matchId) {
  const [rides, setRides]               = useState([]);
  const [bookedRideIds, setBookedRideIds] = useState(new Set());
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState(null);

  // Always-on: real-time rides (filtered by matchId if provided, all rides if not)
  useEffect(() => {
    const q = matchId
      ? query(collection(db, "rides"), where("matchId", "==", matchId))
      : query(collection(db, "rides"));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setRides(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoading(false);
      },
      (err) => { setError(err.message); setLoading(false); }
    );
    return () => unsub();
  }, [matchId]);

  // Auth-gated: track which rides the current user has already booked
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (!user) {
        setBookedRideIds(new Set());
        return;
      }
      const q = query(
        collection(db, "requests"),
        where("passengerId", "==", user.uid),
        where("status", "==", "accepted")
      );
      const unsubSnap = onSnapshot(q, (snap) => {
        setBookedRideIds(new Set(snap.docs.map((d) => d.data().rideId)));
      });
      return unsubSnap;
    });
    return () => unsubAuth();
  }, []);

  async function requestSeat(rideId) {
    const user = auth.currentUser;
    if (!user) throw new Error("Not signed in");
    if (bookedRideIds.has(rideId)) return; // already booked (fast local guard)

    const rideRef = doc(db, "rides", rideId);
    // Deterministic request id: one per (user, ride). A second concurrent click
    // resolves to the SAME doc ref, so the transaction's existence check below
    // catches it even before the snapshot listener has updated bookedRideIds.
    const reqRef = doc(db, "requests", `${rideId}_${user.uid}`);

    await runTransaction(db, async (txn) => {
      const [rideSnap, reqSnap] = await Promise.all([
        txn.get(rideRef),
        txn.get(reqRef),
      ]);
      if (!rideSnap.exists()) throw new Error("Ride not found");
      if (reqSnap.exists()) return; // already booked — no double decrement

      const { availableSeats } = rideSnap.data();
      if (availableSeats <= 0) throw new Error("No seats available");

      txn.update(rideRef, {
        availableSeats: availableSeats - 1,
        status: availableSeats - 1 === 0 ? "full" : "open",
      });

      txn.set(reqRef, {
        rideId,
        passengerId: user.uid,
        passengerName: user.displayName || user.email || "Passenger",
        status: "accepted",
        requestTime: serverTimestamp(),
      });
    });
  }

  return { rides, bookedRideIds, requestSeat, loading, error };
}
