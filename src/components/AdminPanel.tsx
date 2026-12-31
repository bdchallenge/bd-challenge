import { useMemo, useState } from 'react';
import { Check, Copy, Download, ShieldCheck, ShieldOff, Trash2, X } from 'lucide-react';
import { encode } from 'uqr';
import { rpc, type Member } from '../lib/access';
import type { Inbox } from '../lib/inbox';
import { AlertsCard } from './AlertsCard';
import { BackupCard } from './BackupCard';

const LOCAL = /^(localhost|127\.)/.test(window.location.hostname);
const APP_URL = LOCAL ? 'https://bd-challenge.scrich933.workers.dev' : window.location.origin;

const STATUS = { pending: 'In attesa', approved: 'Attivo', rejected: 'Rifiutato' };
const ROLE = { member: '', admin: 'Amministratore', owner: 'Titolare' };

export function AdminPanel({ me, inbox }: { me: Member; inbox: Inbox }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);

  const run = async (name: string, args: Record<string, unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await rpc(name, args);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
    await inbox.reload();
    setRemoving(null);
    setBusy(false);
  };
  const decide = (member: Member, approve: boolean) =>
    void run('decide_access', { p_user: member.user_id, p_approve: approve });

  const pending = inbox.members.filter((m) => m.status === 'pending');
  const others = inbox.members.filter((m) => m.status !== 'pending');

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <section className="space-y-3">
        <h2 className="text-3xl">Richieste di accesso</h2>
        {(error ?? inbox.error) && (
          <p role="alert" className="panel text-wrong">
            {error ?? inbox.error}
          </p>
        )}
        {pending.length === 0 && <p className="panel text-gray-700">Nessuna richiesta in attesa.</p>}
        {pending.map((m) => (
          <div key={m.user_id} className="panel space-y-3">
            <Identity member={m} />
            <div className="grid grid-cols-2 gap-3">
              <button type="button" className="btn !px-3" disabled={busy} onClick={() => decide(m, true)}>
                <Check className="h-5 w-5" aria-hidden /> Accetta
              </button>
              <button type="button" className="btn btn-light !px-3" disabled={busy} onClick={() => decide(m, false)}>
                <X className="h-5 w-5" aria-hidden /> Rifiuta
              </button>
            </div>
          </div>
        ))}
      </section>

      {inbox.resets.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-2xl">Password dimenticate</h2>
          <p className="text-gray-700">
            Fatti leggere il codice dalla persona, a voce o al telefono. Approva solo se è uguale a questo.
          </p>
          {inbox.resets.map((r) => (
            <div key={r.id} className="panel space-y-3">
              <div>
                <p className="font-semibold">{r.full_name}</p>
                <p className="break-all text-sm text-gray-600">{r.email}</p>
                <p className="mt-1 text-2xl font-semibold tracking-widest" aria-label={`Codice ${r.code}`}>
                  {r.code}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  className="btn !px-3"
                  disabled={busy}
                  onClick={() => void run('decide_password_reset', { p_id: r.id, p_approve: true })}
                >
                  <Check className="h-5 w-5" aria-hidden /> Approva
                </button>
                <button
                  type="button"
                  className="btn btn-light !px-3"
                  disabled={busy}
                  onClick={() => void run('decide_password_reset', { p_id: r.id, p_approve: false })}
                >
                  <X className="h-5 w-5" aria-hidden /> Rifiuta
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      <AlertsCard />

      <InviteCard />

      <section className="space-y-3">
        <h2 className="text-2xl">Iscritti</h2>
        {others.map((m) => (
          <div key={m.user_id} className="panel space-y-3">
            <div className="flex items-start justify-between gap-3">
              <Identity member={m} />
              <span className="shrink-0 rounded-full bg-brand-light px-3 py-1 text-sm">
                {ROLE[m.role] || STATUS[m.status]}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {me.role === 'owner' && m.role !== 'owner' && m.status === 'approved' && (
                <button
                  type="button"
                  className="btn btn-light !px-4 !text-sm"
                  disabled={busy}
                  onClick={() => void run('set_admin', { p_user: m.user_id, p_admin: m.role !== 'admin' })}
                >
                  {m.role === 'admin' ? (
                    <ShieldOff className="h-4 w-4" aria-hidden />
                  ) : (
                    <ShieldCheck className="h-4 w-4" aria-hidden />
                  )}
                  {m.role === 'admin' ? 'Togli amministratore' : 'Rendi amministratore'}
                </button>
              )}
              {m.role === 'member' && (
                <>
                  <button
                    type="button"
                    className="btn btn-light !px-4 !text-sm"
                    disabled={busy}
                    onClick={() => decide(m, m.status === 'rejected')}
                  >
                    {m.status === 'rejected' ? 'Accetta' : 'Blocca'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-light !px-4 !text-sm !text-wrong"
                    disabled={busy}
                    onClick={() =>
                      removing === m.user_id
                        ? void run('remove_member', { p_user: m.user_id })
                        : setRemoving(m.user_id)
                    }
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                    {removing === m.user_id ? 'Confermi? Elimina' : 'Elimina'}
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </section>

      {me.role === 'owner' && <BackupCard />}
    </div>
  );
}

function Identity({ member }: { member: Member }) {
  return (
    <div className="min-w-0">
      <p className="font-semibold">{member.full_name}</p>
      <p className="break-all text-sm text-gray-600">{member.email}</p>
      <p className="text-sm text-gray-600">Iscrizione: {new Date(member.requested_at).toLocaleDateString('it-IT')}</p>
    </div>
  );
}

function drawQr(text: string): string {
  const { data } = encode(text, { ecc: 'M', border: 4 });
  const scale = Math.ceil(800 / data.length);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = data.length * scale;
  const context = canvas.getContext('2d');
  if (!context) return '';
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#1f3f36';
  data.forEach((row, y) => row.forEach((on, x) => on && context.fillRect(x * scale, y * scale, scale, scale)));
  return canvas.toDataURL('image/png');
}

function InviteCard() {
  const qr = useMemo(() => drawQr(APP_URL), []);
  const [copied, setCopied] = useState(false);
  return (
    <section className="panel space-y-3 text-center">
      <h2 className="text-2xl">Invita gli incaricati</h2>
      <img src={qr} alt={`QR code per aprire ${APP_URL}`} className="mx-auto w-56 max-w-full" />
      <p className="break-all text-sm text-gray-700">{APP_URL}</p>
      {LOCAL && <p className="text-sm text-wrong">Versione di prova: invialo solo dopo la pubblicazione.</p>}
      <div className="flex flex-wrap justify-center gap-3">
        <a className="btn" href={qr} download="bd-challenge-qr.png">
          <Download className="h-5 w-5" aria-hidden /> Scarica il QR
        </a>
        <button
          type="button"
          className="btn btn-light"
          onClick={() => void navigator.clipboard.writeText(APP_URL).then(() => setCopied(true), () => {})}
        >
          <Copy className="h-5 w-5" aria-hidden /> {copied ? 'Link copiato' : 'Copia il link'}
        </button>
      </div>
    </section>
  );
}
