import { Eyebrow } from "@/components/atoms/Eyebrow";
import { Icon } from "@/components/atoms/Icon";
import { SecondaryButton } from "@/components/atoms/SecondaryButton";
import { signOutEverywhereAction } from "@/app/actions/auth";

export function ProfileSecurity() {
  return (
    <section
      aria-labelledby="sessions-title"
      className="rounded-[18px] border border-line bg-surface p-[26px] shadow-[var(--shadow)] max-[620px]:p-[20px]"
    >
      <Eyebrow>Seguridad</Eyebrow>
      <h2 id="sessions-title" className="font-display text-[21px] font-bold tracking-[-.03em] text-text">
        Sesiones
      </h2>
      <p className="mb-[18px] mt-[6px] text-[13px] leading-[1.55] text-muted">
        Si ves actividad que no reconoces, cierra sesión en todos los dispositivos y cambia tu contraseña.
      </p>
      <ul className="grid gap-2">
        <li className="flex items-center justify-between gap-3 rounded-[13px] border border-line bg-[#fbfcfa] px-[14px] py-[12px] dark:bg-[#1b231d]">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid h-[36px] w-[36px] shrink-0 place-items-center rounded-[10px] bg-surface-2 text-[17px] text-text">
              <Icon name="check" />
            </span>
            <span className="min-w-0">
              <span className="flex flex-wrap items-center gap-2 text-[13.5px] font-bold text-text">
                Este navegador
                <span className="rounded-full bg-accent px-2 py-[2px] text-[10px] font-bold uppercase tracking-[.08em] text-dark">
                  Actual
                </span>
              </span>
              <span className="block truncate text-[12px] text-muted">
                Sesión iniciada con tu cuenta
              </span>
            </span>
          </div>
        </li>
      </ul>
      <form action={signOutEverywhereAction} className="mt-[14px]">
        <SecondaryButton type="submit" className="inline-flex items-center gap-2">
          <Icon name="logout" className="text-[15px]" />
          Cerrar sesión en todos los dispositivos
        </SecondaryButton>
      </form>
    </section>
  );
}
