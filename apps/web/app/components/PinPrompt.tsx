"use client";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Modal } from "@repo/ui/modal";
import { useOwnerStore } from "@/stores/use-owner";

export function PinPrompt({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const login = useOwnerStore((s) => s.login);

  const submit = async () => {
    if (loading) return;

    setLoading(true);
    setError(null);
    const err = await login(pin);
    setLoading(false);

    if (err) {
      setError(err);
      return;
    }

    setPin("");
    onClose();
  };

  const errorMessage =
    error === "PIN salah"
      ? "PIN salah. Periksa huruf besar/kecil dan jangan sertakan tanda kutip."
      : error;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Masuk Mode Pemilik"
      footer={
        <>
          <button
            onClick={onClose}
            className="rounded-lg border border-zinc-700 px-4 py-2 text-sm font-semibold hover:bg-zinc-800"
          >
            Batal
          </button>
          <button
            onClick={() => void submit()}
            disabled={loading}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Memproses..." : "Masuk"}
          </button>
        </>
      }
    >
      <label className="block text-sm font-medium" htmlFor="owner-pin">
        PIN Pemilik
      </label>
      <div className="relative mt-2">
        <input
          id="owner-pin"
          type={showPin ? "text" : "password"}
          inputMode="text"
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          value={pin}
          onChange={(e) => {
            setPin(e.target.value);
            if (error) setError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") void submit();
          }}
          className="w-full rounded-lg border border-zinc-700 bg-zinc-900/50 py-2.5 pl-3 pr-10 text-sm focus:border-primary focus:outline-none"
          placeholder="Masukkan PIN"
        />
        <button
          type="button"
          onClick={() => setShowPin((v) => !v)}
          aria-label={showPin ? "Sembunyikan PIN" : "Tampilkan PIN"}
          className="absolute inset-y-0 right-0 flex items-center px-3 text-zinc-400 hover:text-zinc-100"
        >
          {showPin ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
        </button>
      </div>
      {errorMessage && <p className="mt-2 text-sm text-red-400">{errorMessage}</p>}
    </Modal>
  );
}
