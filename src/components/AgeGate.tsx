"use client";

import { useEffect, useState } from "react";
import { Logo } from "./Logo";

const KEY = "sq_age_ok";

export function AgeGate() {
  const [show, setShow] = useState(false);
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!document.cookie.includes(`${KEY}=1`)) setShow(true);
  }, []);

  if (!show) return null;

  function accept() {
    document.cookie = `${KEY}=1; path=/; max-age=${60 * 60 * 24 * 30}; samesite=lax`;
    setShow(false);
  }

  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-black/95 p-4 backdrop-blur" role="dialog" aria-modal="true" aria-labelledby="age-title">
      <div className="card w-full max-w-lg p-8 text-center">
        <Logo size="md" href={null} />
        {denied ? (
          <p className="mt-8 text-mute">Sorry, you must be 18 or older and a qualified researcher to access this site.</p>
        ) : (
          <>
            <h2 id="age-title" className="mt-8 font-display text-2xl font-bold">Age & research use verification</h2>
            <p className="mt-4 text-sm leading-relaxed text-mute">
              This site sells chemicals and materials strictly for laboratory research use. By entering, you confirm you are at least <b className="text-white">18 years old</b>, that you are purchasing for legitimate in-vitro research, and that no product will be used for human or animal consumption.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <button className="btn-hot" onClick={accept}>
                I am 18+ and agree
              </button>
              <button className="btn-ghost" onClick={() => setDenied(true)}>
                Exit
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
