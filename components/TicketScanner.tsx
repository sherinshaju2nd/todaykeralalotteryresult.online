"use client";

import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";
import { createPortal } from "react-dom";
import type { Worker } from "tesseract.js";
import { captureFrame, createReader, pictureFromFile, readTicketNumber } from "@/lib/ticketScan";

/** The same number must be read this many times before it is offered, to filter out misreads. */
const READS_NEEDED = 2;
/** Pause between two reads, so the phone stays responsive. */
const READ_PAUSE_MS = 150;

type TorchCapabilities = MediaTrackCapabilities & { torch?: boolean };

const message = (err: unknown): string => (err instanceof Error ? err.message : String(err));

const HINT = "Hold the ticket so its printed number fills the frame.";

/** Full-screen camera ticket check. The visitor confirms the number before it is compared. */
const TicketScanner = ({ onClose }: { onClose: () => void }) => {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const reader = useRef<Promise<Worker> | null>(null);
  const [status, setStatus] = useState("Starting the camera…");
  const [found, setFound] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [track, setTrack] = useState<MediaStreamTrack | null>(null);
  const [torch, setTorch] = useState(false);

  /** One reader per opening, shared by the camera and the photo picker; a failed start can be retried. */
  const getReader = useCallback((): Promise<Worker> => {
    reader.current ??= createReader().catch((err: unknown) => {
      reader.current = null;
      throw err;
    });
    return reader.current;
  }, []);

  const show = useCallback((ticket: string) => {
    navigator.vibrate?.([80, 40, 80]);
    setFound(ticket);
  }, []);

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
    return () => {
      const pending = reader.current;
      reader.current = null;
      pending?.then((worker) => worker.terminate()).catch((err: unknown) => console.warn("[scanner] stop:", message(err)));
    };
  }, []);

  // The camera runs only while a number is being looked for.
  useEffect(() => {
    if (found !== null) return;
    let stopped = false;
    let stream: MediaStream | null = null;

    const run = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error("no camera access in this browser");
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } },
        });
        if (stopped || !video.current) {
          stream.getTracks().forEach((item) => item.stop());
          return;
        }
        video.current.srcObject = stream;
        await video.current.play();
        setTrack(stream.getVideoTracks()[0] ?? null);
        setCameraReady(true);
      } catch (err: unknown) {
        if (stopped) return;
        console.warn("[scanner] camera:", message(err));
        setStatus("The camera could not be opened. Allow camera access, or choose a photo of the ticket.");
        return;
      }

      try {
        setStatus("Getting the number reader ready…");
        const worker = await getReader();
        if (!stopped) setStatus(HINT);
        const reads = new Map<string, number>();
        while (!stopped) {
          const picture = video.current && frame.current ? captureFrame(video.current, frame.current) : null;
          const ticket = picture ? await readTicketNumber(worker, picture) : null;
          if (stopped) return;
          if (ticket) {
            const count = (reads.get(ticket) ?? 0) + 1;
            reads.set(ticket, count);
            if (count >= READS_NEEDED) {
              show(ticket);
              return;
            }
          }
          await new Promise((resolve) => setTimeout(resolve, READ_PAUSE_MS));
        }
      } catch (err: unknown) {
        if (stopped) return;
        console.error("[scanner] reader:", message(err));
        setStatus("The number reader could not be loaded. Check your connection, or type the number instead.");
      }
    };
    void run();

    return () => {
      stopped = true;
      stream?.getTracks().forEach((item) => item.stop());
      setTrack(null);
      setTorch(false);
      setCameraReady(false);
    };
  }, [found, getReader, show]);

  const onPhoto = async ({ target }: ChangeEvent<HTMLInputElement>) => {
    const [file] = target.files ?? [];
    target.value = "";
    if (!file) return;
    try {
      setStatus("Reading the photo…");
      const picture = await pictureFromFile(file);
      const ticket = await readTicketNumber(await getReader(), picture);
      if (ticket) show(ticket);
      else setStatus("No ticket number was found in that photo. Try a closer, sharper one.");
    } catch (err: unknown) {
      console.error("[scanner] photo:", message(err));
      setStatus("That photo could not be read. Try another one, or type the number instead.");
    }
  };

  const hasTorch = Boolean((track?.getCapabilities?.() as TorchCapabilities | undefined)?.torch);
  const toggleTorch = async () => {
    try {
      await track?.applyConstraints({ advanced: [{ torch: !torch } as MediaTrackConstraintSet] });
      setTorch(!torch);
    } catch (err: unknown) {
      console.warn("[scanner] light:", message(err));
      setStatus("The light could not be switched on.");
    }
  };

  return createPortal(
    <dialog ref={dialog} className="scanner" aria-labelledby="scanner-title" onClose={onClose}>
      <header className="scanner-head">
        <h2 id="scanner-title">Scan your ticket</h2>
        {hasTorch ? (
          <button type="button" className="scanner-pill" aria-pressed={torch} onClick={() => void toggleTorch()}>
            Light
          </button>
        ) : null}
        <button type="button" className="scanner-pill" onClick={() => dialog.current?.close()}>
          Close
        </button>
      </header>

      {found === null ? (
        <>
          <div className="scanner-view">
            <video ref={video} playsInline muted aria-label="Camera picture" />
            <div ref={frame} className="scanner-frame" data-active={cameraReady} />
          </div>
          <div className="scanner-foot">
            <p role="status">{status}</p>
            <label className="scanner-pill">
              Choose a photo
              <input type="file" accept="image/*" onChange={(event) => void onPhoto(event)} />
            </label>
            <a className="scanner-pill" href="/check-ticket">
              Type the number
            </a>
            <p className="scanner-note">Your picture stays on this device. It is not uploaded.</p>
          </div>
        </>
      ) : (
        <form className="scanner-found" action="/check-ticket" method="get">
          <label htmlFor="scanned-number">Is this the number on your ticket?</label>
          <input
            id="scanned-number"
            name="n"
            defaultValue={found}
            maxLength={12}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            required
          />
          <p>Compare every letter and digit, and correct any that are wrong.</p>
          <button type="submit" className="scanner-go">
            Check this ticket
          </button>
          <button type="button" className="scanner-pill" onClick={() => setFound(null)}>
            Scan again
          </button>
        </form>
      )}
    </dialog>,
    document.body,
  );
};

export default TicketScanner;
