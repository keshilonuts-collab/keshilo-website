/* eslint-disable @next/next/no-img-element */
import { instagramUrl, whatsappUrl } from "@/lib/config";

/** What visitors see while the owner has switched the website off in Admin → Settings. */
export function OfflineScreen({ image, message, whatsapp, instagram }: { image: string; message: string; whatsapp: string; instagram: string }) {
  return (
    <main className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-forest-deep px-4 py-8 text-center text-cream">
      {image ? (
        <>
          {/* Soft blurred copy fills the screen behind the image, so any image shape looks finished */}
          <img src={image} alt="" aria-hidden className="absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-2xl" />
          <img src={image} alt={message || "Keshilo Nuts will be back soon"} className="relative max-h-[78svh] w-auto max-w-full rounded-2xl object-contain shadow-[0_30px_80px_-30px_rgba(0,0,0,.7)]" />
        </>
      ) : (
        <div className="relative">
          <img src="/brand/logo-3d.webp" alt="Keshilo Nuts" className="mx-auto h-auto w-[220px] sm:w-[300px]" />
          <p className="mt-6 font-serif text-2xl italic sm:text-3xl">We’ll be back soon</p>
        </div>
      )}
      {message && <p className="relative mt-5 max-w-xl text-[15px] leading-relaxed text-cream/90 sm:text-base">{message}</p>}
      <div className="relative mt-6 flex flex-wrap justify-center gap-3">
        {whatsapp && <a href={whatsappUrl(whatsapp, "Hi Keshilo Nuts!")} target="_blank" rel="noopener noreferrer" className="btn bg-[#25D366] text-white">WhatsApp us</a>}
        {instagram && <a href={instagramUrl(instagram)} target="_blank" rel="noopener noreferrer" className="btn border border-cream/40 text-cream hover:border-gold">Instagram</a>}
      </div>
    </main>
  );
}
