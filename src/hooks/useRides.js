import { useState, useEffect } from "react";
import {
  collection, query, where, onSnapshot,
  doc, addDoc, getDoc, getDocs, deleteDoc, runTransaction, serverTimestamp,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { onAuthStateChanged } from "firebase/auth";
import { db, auth, storage } from "../lib/firebase";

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

  async function postRide({ origin, destination, departureTime, carModel, contact, totalSeats, proofFile }) {
    const user = auth.currentUser;
    if (!user) throw new Error("Not signed in");

    const seats = Number(totalSeats);
    if (!origin?.trim())        throw new Error("Pickup location is required");
    if (!departureTime?.trim()) throw new Error("Departure time is required");
    if (!carModel?.trim())      throw new Error("Car model is required");
    if (!Number.isInteger(seats) || seats < 1 || seats > 7) {
      throw new Error("Seats must be between 1 and 7");
    }

    // One ride per user — check across all matches, not just this one.
    const existing = await getDocs(
      query(collection(db, "rides"), where("driverId", "==", user.uid))
    );
    if (!existing.empty) {
      throw new Error("You can only post one ride at a time. Delete your existing ride first.");
    }

    // Optional proof image → Firebase Storage. Done after the one-ride check
    // so we never upload for a post that can't succeed.
    let proofUrl = "", proofPath = "";
    if (proofFile) {
      proofPath = `rideProofs/${user.uid}/${crypto.randomUUID()}`;
      const storageRef = ref(storage, proofPath);
      await uploadBytes(storageRef, proofFile);
      proofUrl = await getDownloadURL(storageRef);
    }

    const name = user.displayName || user.email?.split("@")[0] || "Driver";
    const initials = name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

    await addDoc(collection(db, "rides"), {
      matchId: matchId || "general",
      driverId: user.uid,
      driverName: name,
      driverEmail: user.email || "",
      driverInitials: initials,
      driverBg: colorFromString(user.uid),
      origin: origin.trim(),
      destination: destination?.trim() || "MetLife Stadium",
      departureTime: departureTime.trim(),
      carModel: carModel.trim(),
      contact: contact?.trim() || "",
      proofUrl,
      proofPath,
      totalSeats: seats,
      availableSeats: seats,
      status: "open",
      createdAt: serverTimestamp(),
    });
  }

  async function deleteRide(rideId) {
    const user = auth.currentUser;
    if (!user) throw new Error("Not signed in");

    const rideRef = doc(db, "rides", rideId);
    const snap = await getDoc(rideRef);
    if (!snap.exists()) return;

    const data = snap.data();
    if (data.driverId !== user.uid) throw new Error("You can only delete your own ride");

    // Delete the proof image first; a missing object shouldn't block the doc delete.
    if (data.proofPath) {
      try { await deleteObject(ref(storage, data.proofPath)); }
      catch (err) { console.warn("Proof image already gone:", err.message); }
    }

    await deleteDoc(rideRef);
  }

  return { rides, bookedRideIds, requestSeat, postRide, deleteRide, loading, error };
}

// Deterministic avatar background from a string (driver uid), so the same
// driver always gets the same color without storing a palette choice.
function colorFromString(str) {
  const palette = ["#B8243B", "#0E7C66", "#2C5FAE", "#A85B00", "#6D2C91", "#1F7A4D", "#9C2A6B"];
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
  return palette[Math.abs(hash) % palette.length];
}
