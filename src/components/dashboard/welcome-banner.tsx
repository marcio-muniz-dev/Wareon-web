
import Image from "next/image";

function WarehouseBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-y-0 right-0 w-[55%] overflow-hidden"
    >
      <Image
        src="/wareon-warehouse-banner.webp"
        alt=""
        fill
        priority
        sizes="55vw"
        className="object-cover object-center"
      />

      <div className="absolute inset-0 bg-gradient-to-r from-[#07336f] via-[#07336f]/25 to-transparent" />

      <div className="absolute inset-y-0 -left-8 w-20 skew-x-[-25deg] bg-blue-600/70" />

      <div className="absolute inset-y-0 left-2 w-8 skew-x-[-25deg] bg-sky-400/40" />
    </div>
  );
}

export function WelcomeBanner() {
  return (
    <section className="relative isolate mb-6 flex min-h-[155px] items-center overflow-hidden rounded-2xl bg-gradient-to-r from-[#061936] via-[#063b83] to-[#0875e7] px-5 py-7 shadow-sm sm:min-h-[176px] sm:px-9">
      <WarehouseBackdrop />

      <div className="relative z-10 max-w-[75%] sm:max-w-[65%]">
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-[36px]">
          Bem-vindo ao Wareon!
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-blue-100 sm:text-[21px]">
          Seu estoque sempre organizado e sob controle.
        </p>
      </div>
    </section>
  );
}
