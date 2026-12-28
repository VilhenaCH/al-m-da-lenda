import type { Habilidade } from "./regras/catalogo";

import type { SVGProps } from "react";
type Props = Omit<SVGProps<SVGSVGElement>, "ref"> & { size?: number | string };
export type Icone = (p: Props) => React.JSX.Element;
// Matrizes de 32 unidades. Cortes negativos preservam a leitura em uma só tinta.
function gravura(d: string, transform?: string): Icone {
  return function Gravura({ size = 24, strokeWidth: _, ...props }) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        aria-hidden="true"
        focusable="false"
        {...props}
      >
        <path
          transform={transform}
          fill="currentColor"
          fillRule="evenodd"
          stroke="none"
          d={d}
        />
      </svg>
    );
  };
}
export const Dices = gravura(
  "M16 1 29 8 30 23 17 31 3 24 2 9ZM16 4 7 9 25 9ZM6 12 5 21 12 12ZM16 11 8 23 24 23ZM20 12 27 21 26 12ZM10 25 17 28 23 25Z M16 15 18 17 15 22Z",
);
export const Dice5 = gravura(
  "M3 5 26 2 30 27 7 30ZM7 8 12 7 12 12 8 13ZM20 7 24 6 25 10 20 12ZM13 15 18 13 18 18 14 19ZM9 22 14 20 14 25 10 26ZM21 20 26 19 26 23 22 25Z",
);
export const Flame = gravura(
  "M8 29Q0 21 9 10L10 17Q19 10 14 1Q24 6 21 16L26 10Q33 23 21 30L23 22 18 25 16 17Q11 23 15 31Z",
);
export const Trees = gravura(
  "M14 1 5 15 10 13 1 25 12 23 11 31 16 29 15 22 22 24 16 15 20 16ZM24 6 20 12 24 19 21 18 25 25 20 25 20 28 31 26 26 17 30 19Z",
);
export const Settings2 = gravura(
  "M4 3 10 2 10 15 14 15 14 22 10 22 10 30 6 29 6 22 2 22 2 15 6 15ZM21 3 26 2 26 8 30 8 30 16 26 16 26 30 22 30 22 16 18 16 18 8 22 8Z",
);
export const Volume2 = gravura(
  "M2 11 9 11 19 3 18 29 9 21 3 22ZM22 9Q31 16 21 23L24 16ZM25 3Q38 16 25 29Q32 15 25 3Z",
);
export const Play = gravura("M7 2 30 15 6 30 7 20 13 15 7 17Z");
export const BookOpen = gravura(
  "M1 5Q8 4 16 8Q22 3 31 4L30 26Q22 24 16 29Q10 25 2 27ZM5 9 5 22 14 24 14 11ZM18 11 18 24 27 21 28 8ZM20 9 20 17 22 15 24 17 25 8Z",
);
export const Heart = gravura(
  "M16 30 3 16Q-2 5 9 3Q13 3 16 8 21 0 28 6L30 13 21 18 28 16Z",
);
export const LayoutGrid = gravura(
  "M3 3 14 2 13 14 2 14ZM18 3 30 3 29 14 17 13ZM3 18 13 17 13 29 2 30ZM18 17 30 18 29 29 17 29Z",
);
export const Rows3 = gravura(
  "M2 4 30 3 28 9 2 9ZM2 14 30 12 29 18 3 19ZM2 24 30 22 28 28 3 29Z",
);
export const Users = gravura(
  "M12 2 20 3 22 10 18 16 13 15 10 9ZM5 30 7 21 14 18 17 22 19 18 25 20 28 29ZM2 8 7 7 9 13 6 17 2 15ZM1 21 6 18 3 27 0 27ZM24 7 29 8 30 15 26 17 23 13ZM27 18 32 21 31 27 30 27Z",
);
export const Shield = gravura(
  "M16 1 30 6 28 18 24 24 16 31 6 23 3 15 2 6ZM16 5 7 9 9 18 16 26 14 17 20 10 16 18 18 24 24 17 26 9Z",
);
export const Plus = gravura(
  "M14 2 19 2 18 13 30 12 29 18 18 18 17 30 12 29 13 18 2 19 3 14 13 13Z",
);
export const Minus = gravura("M2 14 30 12 29 18 3 20Z");
export const LogIn = gravura(
  "M13 2 30 3 29 29 13 30 14 26 25 25 26 7 12 6ZM1 14 11 13 10 8 22 16 10 25 11 19 2 19Z",
);
export const LogOut = gravura(
  "M19 2 2 3 3 29 19 30 18 26 7 25 6 7 20 6ZM10 14 20 13 19 8 31 16 19 25 20 19 11 19Z",
);
export const Cloud = gravura(
  "M6 26Q-2 24 2 15L7 13Q9 3 18 5L24 9 25 13Q33 14 30 23L26 26ZM8 16 14 23 24 10 14 18Z",
);
export const UserRound = gravura(
  "M6 14 10 4 16 1 23 5 26 14 22 17 26 19 31 23 30 30 2 30 1 23 10 17ZM10 12 13 18 16 20 20 18 22 11 17 8ZM11 21 16 28 21 21 16 24Z",
);
export const Swords = gravura(
  "M2 2 10 5 24 21 27 18 30 20 27 24 31 28 28 31 24 27 20 30 18 27 21 24 5 10ZM30 1 27 10 21 16 16 11 23 4ZM10 17 15 22 12 25 15 28 12 30 8 27 4 31 1 28 5 23 2 20 4 18 7 21Z",
);
export const Search = gravura(
  "M26 12A12 12 0 1 1 2 12A12 12 0 1 1 26 12ZM22 12A8 8 0 1 0 6 12A8 8 0 1 0 22 12ZM19 23 25 18 31 28 27 31ZM8 15 10 8 17 6 12 10Z",
);
export const X = gravura(
  "M5 1 16 12 27 2 30 6 19 16 30 27 25 30 15 19 5 31 1 27 12 16 3 8Z",
);
export const ChevronRight = gravura("M8 3 14 3 27 16 8 30 7 25 19 16Z");
export const Pencil = gravura(
  "M2 30 5 20 20 5 27 12 12 27ZM8 21 12 25 5 27ZM22 4 25 1 31 7 28 10ZM12 18 20 9 22 11Z",
);
export const Trash2 = gravura(
  "M2 6 11 5 12 2 20 2 22 5 30 5 29 9 2 10ZM6 12 27 11 24 30 8 30ZM11 15 12 27 14 26 14 14ZM19 14 18 26 21 25 22 14Z",
);
export const Contact = gravura(
  "M2 5 12 5 12 2 20 2 20 5 30 4 29 28 3 30ZM8 12 13 11 14 15 11 18 8 16ZM6 24 7 20 12 19 16 21 16 24ZM18 13 27 11 26 15 18 16ZM18 20 25 18 24 22 18 23Z",
);
export const Save = gravura(
  "M3 3 23 2 30 9 29 29 2 30ZM9 6 9 13 22 12 21 6ZM8 18 8 26 24 25 24 17ZM17 7 20 7 20 11 17 11Z",
);
export const ArrowLeft = gravura(
  "M1 17 15 2 16 8 10 14 30 12 29 18 10 19 16 25 14 30Z",
);
export const Check = gravura("M1 16 5 12 12 20 29 1 31 5 13 30Z");
export const LockKeyhole = gravura(
  "M4 13 7 13 7 9Q8 0 17 1Q26 1 25 12L29 12 28 29 4 31ZM11 13 21 12Q21 4 16 5Q11 5 11 13ZM13 19 16 16 20 19 18 22 19 26 14 26 15 22Z",
);
export const Globe = gravura(
  "M16 1A15 15 0 1 1 15.9 1ZM6 10 12 6 17 5 12 11 15 14 23 10 26 15 21 19 18 26 14 26 12 19 6 16Z",
);
export const Bookmark = gravura(
  "M6 2 27 3 25 31 16 24 5 30ZM10 7 23 6 22 10 10 11Z",
);
export const CirclePlus = gravura(
  "M4 6 14 1 25 4 31 14 28 24 19 31 8 28 1 19ZM14 6 14 14 6 14 6 18 14 18 14 26 18 25 18 18 26 17 26 13 18 14 18 6Z",
);
export const Eye = gravura(
  "M0 16Q15 -6 32 16Q15 37 0 16ZM5 16 10 20Q7 16 10 12ZM27 16 22 12Q25 16 22 20ZM13 12 16 22 19 12 16 15Z",
);
export const SlidersHorizontal = gravura(
  "M1 7 6 7 7 3 13 2 14 6 30 5 30 10 14 10 13 14 6 14 6 11 1 11ZM2 22 17 21 18 17 25 17 25 20 31 20 30 25 26 25 25 29 18 30 17 25 2 26Z",
);
export const Crop = gravura(
  "M6 1 11 2 10 21 31 20 30 25 5 26 6 11 1 11 2 6 6 6ZM13 6 27 5 26 18 22 19 22 10 13 11ZM22 27 26 27 26 31 21 31Z",
);
export const ImagePlus = gravura(
  "M2 5 18 4 17 9 6 9 6 22 13 14 19 21 22 18 26 23 26 16 30 16 29 28 2 29ZM23 1 27 1 27 6 32 6 31 10 27 10 27 14 23 14 23 10 19 10 19 6 23 6Z",
);
export const Settings = gravura(
  "M12 1 20 1 21 6 25 7 29 6 32 13 28 16 28 19 31 23 25 29 20 26 18 31 11 31 10 26 5 28 1 21 5 17 4 14 0 11 5 4 10 6ZM16 9 10 12 9 18 14 23 21 21 23 14Z",
);
export const History = gravura(
  "M3 3 8 8Q18 -3 28 9Q36 23 20 30Q8 33 3 20L8 19Q16 33 26 19Q28 5 15 7L11 10 16 14 1 15ZM14 10 18 9 18 15 23 20 20 22 14 17Z",
);
export const TrendingUp = gravura(
  "M1 24 11 13 17 18 24 10 18 7 31 3 30 18 27 14 17 26 11 21 3 30Z",
);
export const NotebookPen = gravura(
  "M2 4 22 2 18 8 8 9 7 25 20 23 25 18 24 29 2 31ZM10 22 12 16 26 2 31 7 16 21ZM10 11 16 10 12 14 10 14Z",
);
export const Zap = gravura("M18 1 27 1 18 13 30 11 8 32 13 19 2 21Z");
export const Pin = gravura(
  "M16 1 30 14 25 16 20 21 19 27 13 22 1 31 10 18 5 13 12 11 17 6Z",
);
export const Copy = gravura(
  "M1 4 20 1 20 6 6 8 6 23 2 24ZM9 10 30 7 29 29 9 31ZM13 14 13 27 25 25 26 12Z",
);
export const Ellipsis = gravura(
  "M1 14 7 12 8 19 2 20ZM12 13 19 12 19 19 13 20ZM24 13 30 12 31 18 24 20Z",
);
export const ArrowDownToLine = gravura(
  "M14 1 19 2 18 14 25 8 29 11 16 24 3 12 6 9 14 15ZM2 27 30 26 29 30 2 31Z",
);
export const EyeOff = gravura(
  "M1 16 9 8 12 11 7 16 10 21 18 25 10 25ZM15 6 24 8 31 16 24 22 20 18 25 16 22 12 18 12ZM2 4 6 1 30 28 27 31Z",
);
export const RotateCw = gravura(
  "M30 2 30 15 17 14 22 10Q11 2 7 16Q8 31 23 23L26 18 31 19Q25 36 9 29Q-4 22 5 9Q13 -1 25 6Z",
);
export const Claquete = gravura(
  "M1 8 27 1 29 7 2 13ZM6 8 9 7 13 10 10 11ZM17 5 20 4 24 7 21 8ZM3 14 30 12 29 29 3 30ZM7 21 26 19 25 22 7 24Z",
);
export const Backpack = gravura(
  "M3 11 7 6 11 6 12 2 20 2 22 6 27 7 30 27 26 30 5 30 2 25ZM14 4 14 6 19 6 18 4ZM7 10 9 15 24 14 25 9ZM8 19 9 26 24 25 24 18ZM11 21 21 20 22 23 11 24Z",
);
export const Flashlight = gravura(
  "M1 26 13 13 11 8 16 3 29 16 24 21 19 19 6 31ZM4 26 7 28 16 18ZM21 3 29 1 25 6ZM27 8 32 7 30 12Z",
);
export const Espelho = gravura(
  "M4 26 7 5 25 1 29 27 16 31ZM8 23 10 8 22 5 25 24 13 26ZM10 17 18 7 13 18 21 11 12 25Z",
);
export const Camera = gravura(
  "M1 9 8 8 10 4 22 4 24 8 31 8 30 27 1 29ZM16 10A8 8 0 1 0 16.1 10ZM16 13A5 5 0 1 1 15.9 13ZM25 11 29 11 29 14 25 14Z",
);
export const Gravador = gravura(
  "M4 2 26 1 28 30 5 31ZM8 6 8 16 23 15 23 5ZM10 9 14 8 14 12 10 13ZM17 8 21 7 21 12 18 12ZM8 20 23 18 23 21 9 23ZM10 25 15 25 15 28 10 28Z",
);
export const Radio = gravura(
  "M6 1 9 1 10 10 16 10 16 6 22 6 22 9 27 9 26 30 6 31ZM10 14 23 12 23 15 10 17ZM10 20 21 18 20 21 10 23ZM18 24 23 24 23 27 18 28Z",
);
export const Binoculars = gravura(
  "M2 17 7 4 14 4 14 10 18 10 19 4 25 4 31 21 29 27 19 28 16 21 12 28 4 28 1 24ZM5 20 5 24 10 24 12 20 8 17ZM20 19 21 24 27 24 27 20 23 17Z",
);
export const Giz = gravura(
  "M2 22 21 2 27 8 8 28 2 29ZM8 21 11 24 22 10ZM14 28 28 26 30 29 13 31ZM24 21 28 21 27 24 23 24Z",
);
export const Cable = gravura(
  "M16 3C1 2 -3 26 12 29L13 25C2 22 6 6 15 7C31 6 29 26 18 25L17 29C34 28 36 3 16 3ZM10 13Q16 5 23 13L21 21 12 22ZM13 15 15 19 19 18 19 14ZM14 23 17 23 16 32 12 32Z",
);
export const PeCabra = gravura(
  "M1 27 19 4Q31 -4 31 11L28 15 24 14 26 8 23 7 6 29 1 31 4 26Z",
);
export const Florete = gravura(
  "M30 1 13 22 17 24 16 27 11 25 5 31 1 28 8 22 4 16 6 15 10 18ZM10 13Q0 15 1 21L5 23 4 20 3 19Z",
);
export const Marreta = gravura(
  "M12 6 19 1 31 14 24 21ZM1 27 15 12 20 17 6 31ZM3 26 8 23 5 28Z",
);
export const Canivete = gravura(
  "M3 30 1 25 11 14 17 20 9 29ZM7 24 10 24 9 27 6 27ZM12 12 24 1 31 1 18 18 16 15 24 6 15 14ZM17 24 26 12 26 18 21 24Z",
);
export const Forcado = gravura(
  "M1 28 14 15 9 9 19 1 13 10 16 12 26 2 19 15 22 17 31 9 24 21 18 19 5 31Z",
);
export const Bastao = gravura(
  "M1 27 5 29 14 16 21 4 26 1 31 5 29 9 11 24 7 31 2 31ZM19 12 27 5 27 8ZM9 23 13 20 10 25Z",
);
export const Facao = gravura(
  "M1 28 10 17 14 21 5 31ZM11 15 24 1 31 2Q30 11 17 21L15 18 27 5 13 17Z",
);
export const Serrote = gravura(
  "M1 25 9 15 17 21 11 30 4 31ZM5 26 10 20 13 22 9 27ZM11 14 28 1 31 4 29 10 27 8 26 14 24 12 22 18 20 16 18 20Z",
);
export const Pa = gravura(
  "M1 27 2 22 11 13 19 21 10 30 4 31ZM5 27 12 18 14 20ZM13 13 20 7 18 4 23 1 31 9 28 14 24 11 18 18Z",
);
export const Cassetete = gravura(
  "M2 28 9 20 4 14 7 11 12 16 26 1 31 6 15 21 7 31Z",
);
export const Corrente = gravura(
  "M3 18 11 11 15 12 12 16 6 22 6 26 11 26 17 19 21 17 19 23 11 31 4 30 1 26ZM12 10 20 2 28 2 31 10 23 18 18 18 26 9 25 6 22 6 13 14ZM9 21 20 9 23 12 12 24Z",
);
export const Bengala = gravura(
  "M2 29 17 6Q24 -3 31 6L30 12 24 16 21 12 26 8 23 6 6 31Z",
);
export const ChaveRoda = gravura(
  "M1 27 12 16 3 8 1 4 6 1 9 4 16 12 26 1 31 6 20 16 31 26 27 31 16 20 6 31Z",
);
export const Baladeira = gravura(
  "M3 2 8 3 15 15 24 2 30 2 26 13 19 20 18 30 12 31 11 19 5 13ZM10 2 15 6 22 2 17 10 13 10Z",
);
export const Arco = gravura(
  "M1 28Q1 2 27 2L29 5 15 7 7 15 5 28ZM4 30 29 5 23 6 31 1 30 11 28 8 7 31ZM10 18 13 16 23 26 18 24Z",
);
export const Besta = gravura(
  "M2 27 15 14 6 9 2 12 3 6 9 5 18 10 27 2 30 4 22 14 27 23 26 29 21 30 23 24 18 17 6 31ZM5 14 20 29 15 21Z",
);
export const Pistola = gravura(
  "M1 9 28 4 31 6 30 13 19 14 17 21 11 21 10 28 2 30 6 16 1 15ZM12 15 12 19 15 19 17 15ZM8 10 26 7 25 9Z",
);
export const Espingarda = gravura(
  "M1 25 11 17 13 18 28 1 31 4 17 19 18 21 14 24 11 22 6 31ZM19 19 28 10 30 12 21 22Z",
);
export const Submetralhadora = gravura(
  "M1 10 7 10 10 7 22 7 23 9 31 9 30 14 23 14 25 25 19 26 17 17 12 17 10 27 4 27 6 16 1 15ZM10 11 19 10 18 13 9 13Z",
);
export const Rifle = gravura(
  "M1 25 10 17 13 17 28 3 31 5 18 18 19 21 15 24 11 22 6 31ZM6 14 18 2 21 4 9 16ZM14 19 17 19 15 22Z",
);
export const Leve = gravura(
  "M5 2 10 2 16 10 22 2 27 2 25 11 29 17 27 29 5 30 3 17 7 11ZM10 10 16 14 22 10 16 25Z",
);
export const Media = gravura(
  "M5 2 12 1 16 7 20 1 27 2 26 11 30 16 28 30 4 30 2 16 6 11ZM8 11 24 10 24 14 8 15ZM8 18 24 17 23 20 9 22ZM8 25 23 23 23 26 8 28Z",
);
export const Pesada = gravura(
  "M2 5 11 2 16 6 20 2 30 4 32 15 27 17 27 30 5 30 5 17 0 16ZM10 9 22 9 23 19 16 26 9 19ZM13 12 19 11 19 18 16 21 13 18ZM3 8 7 7 6 13 3 14ZM25 7 28 8 29 14 25 13Z",
);
export const Estado = gravura(
  "M3 3 15 6 29 2 27 21 16 31 4 22ZM6 10 7 18 10 20 14 15ZM26 9 18 15 21 19 25 17ZM11 23 16 27 21 22 16 23Z",
);
export const KitMedicina = gravura(
  "M2 10 10 9 11 4 22 3 23 8 30 8 29 27 3 29ZM14 7 14 9 20 8 19 6ZM13 12 13 16 8 17 8 21 13 20 14 25 19 24 18 20 24 19 23 15 18 16 18 11Z",
);
export const Reparos = gravura(
  "M2 9 10 8 11 3 21 2 22 8 30 7 30 27 3 29ZM14 6 14 8 19 8 18 5ZM8 24 15 17 15 13 20 10 19 14 21 16 25 14 23 19 18 20 12 26Z",
);
export const Package = gravura(
  "M2 8 16 1 30 8 29 24 16 31 2 24ZM6 9 16 14 25 9 21 7 14 11 11 9 18 5 15 4ZM6 13 6 22 14 26 14 17ZM18 17 18 26 26 22 26 13Z",
);
export const Nerdola = gravura(
  "M1 6 29 4 31 9 28 23 19 24 21 27 26 27 26 30 7 31 6 28 12 27 13 24 3 25ZM5 10 7 21 25 19 26 8ZM8 13 14 15 10 19 11 16ZM16 16 22 15 21 18 16 18Z",
);
export const Revoltado = gravura(
  "M2 10 7 6 9 14 10 4 15 2 15 13 18 2 23 3 21 13 25 5 30 8 26 20 22 24 21 31 10 30 9 24 3 18ZM7 16 18 15 21 18 16 18 13 23 13 19Z",
);
export const Patricinha = gravura(
  "M1 11 7 4 24 3 31 11 16 30ZM5 11 11 11 8 7ZM13 10 20 10 16 6ZM22 10 28 10 24 6ZM6 14 14 23 10 14ZM14 14 16 24 20 13ZM23 13 19 22 27 13Z",
);
export const Atleta = gravura(
  "M20 2 26 2 27 7 23 10 19 7ZM2 11 11 7 18 10 23 15 30 12 29 17 22 20 17 16 15 21 22 24 24 31 19 31 16 26 9 24 6 19 13 12ZM1 27 8 23 12 27 5 30Z",
);
export const Enfermeiro = gravura(
  "M1 7 16 1 31 7 25 17 24 26 16 31 8 27 7 18ZM14 5 14 9 10 9 10 12 14 12 14 16 18 16 18 12 22 12 22 9 18 9 18 5ZM10 19 11 24 16 21 21 24 22 19Z",
);
export const Cacador = gravura(
  "M1 1 7 9 6 2 10 11 14 13 18 13 23 9 24 2 25 8 31 1 29 11 24 14 28 18 22 20 19 30 13 31 10 20 3 17 7 14 2 10ZM10 15 15 17 14 21ZM22 15 17 17 18 21ZM14 26 18 26 16 29Z",
);
export const Mecanico = gravura(
  "M2 25 14 13Q10 2 23 1L19 8 24 12 31 6Q32 19 21 19L8 31 3 30ZM6 25 9 24 10 27 7 28Z",
);
export const Reporter = gravura(
  "M2 5 21 2 28 7 30 27 4 31ZM6 9 17 7 18 11 7 13ZM7 16 14 15 15 24 8 25ZM18 16 25 14 25 17 18 19ZM18 22 26 19 26 22 18 25ZM20 6 21 11 26 10Z",
);
export const Motorista = gravura(
  "M1 12 6 4 26 4 31 13 29 26 24 28 22 24 9 24 7 28 2 26ZM6 13 26 12 23 7 9 7ZM5 16 12 18 11 21 5 20ZM21 18 28 15 27 20 21 21Z",
);
export const Vigilante = gravura(
  "M16 1 29 6 27 20 16 31 4 21 2 6ZM5 15Q16 4 27 14Q17 27 5 15ZM12 12 17 10 21 15 17 20 12 18Z",
);
export const Teorico = gravura(
  "M1 1 11 2 10 11 2 10ZM22 4 30 3 31 13 22 12ZM11 21 20 20 21 30 10 31ZM9 13 13 8 20 9 20 12 24 15 19 19 16 17 12 20ZM6 12 10 20 7 23 3 13ZM26 15 30 16 24 26 22 23Z",
);
export const Esoterico = gravura(
  "M16 1 29 23 3 23ZM8 19Q15 9 24 19ZM15 17 18 17 16 20ZM2 10 7 17 9 14ZM30 10 25 17 23 14ZM10 25 22 25 16 32Z",
);
export const Marombeiro = gravura(
  "M1 11 5 10 6 23 2 24ZM6 6 12 5 12 13 20 12 20 5 26 4 26 26 20 27 20 18 12 19 12 27 7 28ZM27 9 31 8 31 21 28 22Z",
);
export const Militar = gravura(
  "M2 7 16 1 30 7 27 24 16 31 5 24ZM6 10 16 15 26 10 25 15 16 20 7 15ZM8 18 16 22 24 18 23 22 16 27 9 22Z",
);
export const Trambiqueiro = gravura(
  "M2 8 12 3 14 6 8 7 10 29 7 30ZM11 8 27 3 31 26 14 30ZM15 16 21 10 27 16 22 24Z",
);
export const BicepsFlexed = gravura(
  "M1 24 7 7 16 2 21 9 14 12 11 10 10 18Q15 12 21 17L25 11 31 13 29 25 14 30ZM8 23 19 26 26 20 20 23Z",
);
export const Brain = gravura(
  "M14 2 8 3 6 9 2 12 1 20 6 24 7 28 14 30 15 18 10 14 12 11 15 13ZM5 19 9 15 8 20 12 23ZM18 2 24 4 25 8 30 12 31 20 26 25 24 29 18 30 17 11 23 8 18 7ZM21 17 27 13 25 19 21 20 20 25Z",
);
export const HeartPulse = gravura(
  "M1 10Q6 0 14 7L16 10 22 4 28 6 31 13 24 22 15 31 6 22ZM4 17 11 16 14 10 17 19 20 14 27 15 22 17 17 25 14 17 12 20Z",
);
export const Drama = gravura(
  "M2 2Q16 9 30 2L28 18 21 27 16 31 7 24 3 15ZM6 10 14 13 11 16 7 15ZM18 13 26 9 24 15 20 16ZM9 18Q16 24 23 17Q16 31 9 18Z",
);
export const ArrowRight = gravura(
  "M1 17 15 2 16 8 10 14 30 12 29 18 10 19 16 25 14 30Z",
  "translate(32 0) scale(-1 1)",
);
export const ArrowUpToLine = gravura(
  "M14 1 19 2 18 14 25 8 29 11 16 24 3 12 6 9 14 15ZM2 27 30 26 29 30 2 31Z",
  "rotate(180 16 16)",
);
export const ChevronLeft = gravura(
  "M8 3 14 3 27 16 8 30 7 25 19 16Z",
  "rotate(180 16 16)",
);
export const ChevronUp = gravura(
  "M8 3 14 3 27 16 8 30 7 25 19 16Z",
  "rotate(-90 16 16)",
);
export const ChevronDown = gravura(
  "M8 3 14 3 27 16 8 30 7 25 19 16Z",
  "rotate(90 16 16)",
);
export const municoes = [1, 2, 3, 4, 5].map((n) =>
  gravura(
    Array.from({ length: n }, (_, i) => {
      const x = 14 + (i - (n - 1) / 2) * 6,
        y = 2 + Math.abs(i - (n - 1) / 2) * 3;
      return "M" + x + " 26V" + (y + 6) + "l2 -6 2 6V26ZM" + x + " 28h4v3h-4Z";
    }).join(" "),
  ),
);
export const insignias: Record<string, Icone> = {
  Nerdola,
  Revoltado,
  Patricinha,
  Atleta,
  Enfermeiro,
  Caçador: Cacador,
  Mecânico: Mecanico,
  Repórter: Reporter,
  Motorista,
  Vigilante,
  "Teórico da Conspiração": Teorico,
  Esotérico: Esoterico,
  Marombeiro,
  Militar,
  Trambiqueiro,
};

const formas: Record<number, Icone> = {
  4: gravura(
    "M16 1 31 28 1 29ZM16 8 7 24 15 20ZM19 13 18 20 25 24ZM12 25 16 22 21 25Z",
  ),
  6: gravura(
    "M16 1 30 8 29 24 16 31 2 24 2 8ZM16 5 7 9 16 13 25 9ZM6 13 6 22 14 26 14 17ZM18 17 18 26 26 22 26 12Z",
  ),
  8: gravura(
    "M16 1 29 11 29 22 16 31 3 22 3 11ZM16 6 9 17 23 17ZM8 21 16 27 24 21ZM6 12 6 16 11 9ZM26 12 21 9 26 16Z",
  ),
  10: gravura(
    "M16 1 30 14 27 22 16 31 4 22 2 14ZM16 6 11 16 16 21 22 16ZM10 7 5 14 8 15ZM22 8 24 15 27 14ZM8 19 16 27 24 19 16 24Z",
  ),
  12: gravura(
    "M16 1 26 5 31 15 27 26 16 31 5 26 1 15 6 5ZM16 8 8 14 11 22 21 22 24 14ZM7 24 16 28 25 24ZM5 14 12 7 8 7ZM20 7 27 14 24 7Z",
  ),
  20: Dices,
};
export function IconeDado({ d }: { d: number }) {
  const I = formas[d] ?? Dices;
  return <I />;
}
const selos: Record<Habilidade, Icone> = {
  Amparo: gravura(
    "M2 16 8 18 13 24 20 24 28 17 31 19 23 29 10 29 1 22ZM16 20 7 11 7 5 12 2 16 6 21 2 26 5 25 11Z",
  ),
  Condução: gravura(
    "M16 1A15 15 0 1 1 15.9 1ZM5 13 27 13Q16 -3 5 13ZM5 17 12 19 14 27 8 24ZM27 17 20 19 18 27 24 24ZM14 15H18V19H14Z",
  ),
  Crime: gravura(
    "M3 10 8 3 21 3 30 11 28 19 23 23 20 30 10 29 6 22 2 18ZM5 13 14 15 11 19 6 17ZM17 15 27 12 25 17 20 19ZM11 24 20 23 18 26 12 26Z",
  ),
  Engano: gravura(
    "M1 7 12 3 18 6 15 20 11 25 4 21ZM4 11 9 13 6 16ZM10 13 15 10 13 15ZM21 9 31 6 27 24 20 30 13 26 17 22 20 25 25 19 19 21ZM21 13 28 11 24 16Z",
  ),
  Erudição: gravura(
    "M2 5 24 2 27 6 27 28 5 31 2 26ZM7 9 7 13 22 10 22 7ZM7 16 7 19 17 17 18 14ZM6 25 7 28 24 25 24 22Z",
  ),
  Esforço: gravura(
    "M2 18 8 6 16 4 22 11 15 15 12 12 10 19 18 15 26 17 30 24 22 29 8 27ZM17 2 24 1 23 6ZM25 8 31 5 28 12Z",
  ),
  Furtividade: gravura(
    "M6 3 11 1 15 7 12 16 5 15 3 8ZM6 18 12 19 11 24 7 24ZM22 9 27 11 29 16 26 23 19 23 17 14ZM20 25 26 25 25 30 21 31Z",
  ),
  Influência: gravura(
    "M1 11 10 11 23 3 22 23 13 19 14 28 8 30 6 20 1 20ZM26 10 30 5 31 10ZM25 15 32 14 31 19ZM25 20 30 23 28 26Z",
  ),
  Investigação: gravura(
    "M1 8 11 2 25 6 28 15 23 22 31 28 27 31 18 24 8 24 2 18ZM6 10 6 17 13 21 21 18 23 11 15 6ZM8 15 14 9 20 13 14 18Z",
  ),
  Luta: gravura(
    "M1 10 5 6 9 13 8 4 13 2 16 12 16 2 22 3 22 12 25 5 30 8 27 20 23 23 23 30 10 30 9 24 4 21ZM8 16 19 14 22 18 15 18 13 23Z",
  ),
  Medicina: gravura(
    "M2 8 10 8 10 3 22 3 22 8 30 8 30 28 2 29ZM13 5V8H19V5ZM13 11V16H8V21H13V26H19V21H24V16H19V11Z",
  ),
  Mobilidade: gravura(
    "M2 12 10 2 15 7 12 12 18 16 22 14 24 21 30 24 29 29 16 26ZM1 17 7 17 9 20 1 20ZM4 23 11 22 13 25 2 26Z",
  ),
  Ocultismo: gravura(
    "M16 2 31 25 1 25ZM16 9 8 21 24 21ZM13 17 16 12 19 17 16 20ZM2 4 10 7 7 12ZM24 11 21 7 30 4ZM13 27 20 27 16 32Z",
  ),
  Pontaria: gravura(
    "M16 3A13 13 0 1 1 15.9 3ZM16 7A9 9 0 1 0 16.1 7ZM14 0H18V12H14ZM14 20H18V32H14ZM0 14H12V18H0ZM20 14H32V18H20ZM14 14H18V18H14Z",
  ),
  Reparos: gravura(
    "M2 25 11 15 10 10 15 8 22 16 17 21 14 19 6 30ZM15 6 22 1 31 10 24 16ZM19 23 22 19 30 26 27 30ZM2 4 6 2 10 8 7 11Z",
  ),
  "Sangue-frio": gravura(
    "M16 1Q22 11 27 18Q30 30 16 31Q2 30 5 18ZM8 17 14 20 14 12 18 12 18 20 24 16 24 20 19 23 22 26 18 28 16 25 13 28 10 26 13 23 8 21Z",
  ),
  Sobrevivência: gravura(
    "M1 28 14 5 11 1 15 1 17 4 21 1 22 3 19 7 31 28ZM9 25 16 13 23 25 16 20Z",
  ),
  Tecnologia: gravura(
    "M7 7H25V25H7ZM12 12V20H20V12ZM9 1H13V6H9ZM18 1H22V6H18ZM9 26H13V31H9ZM18 26H22V31H18ZM1 9H6V13H1ZM1 18H6V22H1ZM26 9H31V13H26ZM26 18H31V22H26Z",
  ),
};
export function SeloHabilidade({ nome }: { nome: Habilidade }) {
  const I = selos[nome];
  return <I className="selo-habilidade" />;
}
