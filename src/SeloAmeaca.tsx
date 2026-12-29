import { imagemSegura } from "./Fotos";
// Arestas duplas e losango partido distinguem ameaças das Vantagens.
const gravuras = {
  Véu: (
    <>
      <path
        fill="#968a78"
        d="M19 178 44 93 52 48 93 12 130 24 156 58 165 114 187 172 147 125 159 176 122 153 94 184 60 155 36 185 49 124Z"
      />
      <path
        fill="#ece6cf"
        d="M20 175 52 52 92 13 129 25 148 50 113 36 73 65 44 151 49 114ZM128 34 154 59 166 119 145 82 159 155 132 105Z"
      />
      <path
        fill="#211d1c"
        d="M51 130 71 62 112 31 137 60 146 152 119 138 94 182 76 134 49 157 71 95Z"
      />
      <path
        fill="#080808"
        d="M61 129 84 65 110 41 130 67 125 110 99 148 87 106Z"
      />
      <path
        fill="#ff422e"
        d="M79 79 99 87 89 89 88 114 85 88ZM109 85 128 73 119 85 113 111 114 87ZM96 120 104 115 110 119 104 122ZM129 124 136 158 128 149ZM66 118 61 151 56 144Z"
      />
      <path
        fill="#fff8dc"
        d="M89 27 58 62 39 108 55 53ZM70 105 85 58 107 44 82 78ZM127 49 140 64 143 105ZM56 45 67 30 79 35 69 46 60 38ZM81 25 96 11 111 15 102 29 91 21 96 28 86 32Z"
      />
      <path
        fill="#b3a898"
        d="M58 163 72 122 71 157ZM116 144 131 99 122 153ZM40 166 58 118 52 147ZM154 118 175 162 158 146Z"
      />
      <path
        fill="#ff4933"
        d="M23 160 82 163 48 167ZM91 168 182 159 155 167ZM57 175 130 172 107 179ZM87 185 115 182 100 190Z"
      />
    </>
  ),
  Galhada: (
    <>
      <path
        fill="#e7e1cb"
        d="M85 95 41 72 22 31 49 56 49 19 61 64 78 71 71 40 94 77ZM115 95 159 72 178 31 151 56 151 19 139 64 122 71 129 40 106 77ZM62 87 94 71 141 85 135 115 116 125 108 166 93 166 83 126 63 116Z"
      />
      <path
        fill="#261714"
        d="M65 98 92 106 86 120 75 114ZM134 97 111 105 114 119 129 112ZM90 163 101 134 109 163 99 155Z"
      />
      <path
        fill="#ff4b35"
        d="M76 104 88 109 83 113ZM115 109 128 102 120 113ZM95 86 106 76 100 106Z"
      />
    </>
  ),
  Eclipse: (
    <>
      <circle cx="100" cy="94" r="56" fill="#fc412b" />
      <circle cx="109" cy="83" r="48" fill="#13110f" />
      <path
        fill="#f6ecd9"
        fillRule="evenodd"
        d="M30 97 100 62 171 97 100 126ZM63 96 101 112 144 96 103 76ZM99 14 106 52 98 46ZM86 146 103 176 110 131 99 151Z"
      />
      <path fill="#fe4731" d="M95 89 103 74 111 96 102 120Z" />
    </>
  ),
};
export type Gravura = keyof typeof gravuras;
export const selos = Object.keys(gravuras) as Gravura[];
export function Selo({
  tipo,
  moldura = true,
  arte,
}: {
  tipo: Gravura;
  moldura?: boolean;
  arte?: string;
}) {
  return (
    <svg aria-hidden="true" viewBox="0 0 240 240" className="selo-ameaca">
      {moldura && (
        <>
          <path
            fill="#431817"
            stroke="#fc4735"
            strokeWidth="4"
            d="M120 4 230 120 120 236 10 120Z"
          />
          <path fill="#170e0c" d="M120 16 221 120 120 224 19 120Z" />
          <path
            fill="#ff513e"
            d="M0 98 35 117 0 148 8 121ZM240 98 206 119 240 147 232 121ZM30 117 122 0 201 94 120 20ZM69 174 120 214 171 175 120 236Z"
          />
        </>
      )}
      {imagemSegura(arte) ? (
        <image
          href={arte}
          x={moldura ? 21 : 0}
          y={moldura ? 21 : 0}
          width={moldura ? 198 : 240}
          height={moldura ? 198 : 240}
          style={{
            clipPath: moldura
              ? "polygon(50% 9%,91% 50%,50% 91%,9% 50%)"
              : undefined,
          }}
        />
      ) : (
        <g
          transform={
            moldura
              ? "translate(50 46) scale(.7)"
              : "translate(12 10) scale(1.08)"
          }
        >
          {gravuras[tipo] ?? gravuras.Eclipse}
        </g>
      )}
    </svg>
  );
}
