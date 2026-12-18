"use client";

export function JumpButton({ managerName }: { managerName?: string }) {
  return (
    <button type="button" aria-haspopup="dialog" aria-controls="vault-jump"
      aria-label={managerName ? "Switch manager, " + managerName : "Jump to"}
      className={managerName ? "club-name" : "vault-action jump-button"}
      onClick={() => {
        const dialog = document.getElementById("vault-jump") as HTMLDialogElement;
        dialog.showModal();
        dialog.querySelector("input")?.focus();
      }}>
      {!managerName && <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="10" cy="10" r="7"/><path d="m15 15 6 6" />
      </svg>}
      {managerName ?? "Jump to"}
      {managerName && <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>}
    </button>
  );
}
