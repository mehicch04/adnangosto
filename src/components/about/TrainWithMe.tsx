import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/icons";

function Words() {
  return (
    <>
      <span className="train-one">Treniraj</span> <span className="train-two">sa mnom</span>
    </>
  );
}

export function TrainWithMe() {
  return (
    <section id="treniraj" aria-labelledby="treniraj-naslov" className="train">
      <div className="train-stage">
        <h2 id="treniraj-naslov" className="train-words">
          <Words />
        </h2>
        <Image
          src="/images/treniraj-leda.webp"
          alt="Adnan Gosto s leđa, podignutih ruku"
          width={823}
          height={533}
          className="train-man"
        />
        <div aria-hidden="true" className="train-words train-line">
          <Words />
        </div>
      </div>
      <div className="train-foot">
        <p>Radim s rekreativcima, trenerima i&nbsp;natjecateljima, online i&nbsp;bilo gdje.</p>
        <Link href="/#suradnja" className="btn btn-dark">
          Pogledaj pakete
          <ArrowRightIcon className="btn-arrow" />
        </Link>
      </div>
    </section>
  );
}
