import { ConfirmarAcao } from "./ConfirmarAcao";
import { useState, useEffect, useRef } from "react";
import { Camera, UserRound, Trash2, Crop, ImagePlus } from "./Icones";

export const formatos = {
  avatar: { largura: 192, altura: 192, max: 32000, nome: "avatar" },
  foto: { largura: 480, altura: 480, max: 108000, nome: "foto" },
  capa: { largura: 1280, altura: 400, max: 212000, nome: "capa" },
};
type Tipo = keyof typeof formatos;
export function imagemSegura(src?: string) {
  return !!src && /^data:image\/(webp|jpeg);base64,[a-z0-9+/]+=*$/i.test(src);
}
export function Avatar({ src, nome = "" }: { src?: string; nome?: string }) {
  return (
    <span className="avatar-jogador">
      {imagemSegura(src) ? (
        <img alt="" src={src} />
      ) : nome ? (
        nome.trim().slice(0, 2).toUpperCase()
      ) : (
        <UserRound />
      )}
    </span>
  );
}
export function corte(
  w: number,
  h: number,
  tipo: Tipo,
  zoom: number,
  x: number,
  y: number,
) {
  const { largura, altura } = formatos[tipo];
  const escala = Math.min(w / largura, h / altura) / zoom;
  const width = largura * escala,
    height = altura * escala;
  return {
    left: ((w - width) * x) / 100,
    top: ((h - height) * y) / 100,
    width,
    height,
  };
}
function comprimir(tela: HTMLCanvasElement, max: number) {
  for (const qualidade of [0.88, 0.78, 0.67, 0.55, 0.42, 0.32, 0.22]) {
    let url = tela.toDataURL("image/webp", qualidade);
    if (!url.startsWith("data:image/webp;"))
      url = tela.toDataURL("image/jpeg", qualidade);
    if (url.length <= max && imagemSegura(url)) return url;
  }
  throw Error(
    "Imagem muito detalhada. Aproxime o corte ou escolha outra imagem.",
  );
}
type Ajuste = { img: HTMLImageElement; zoom: number; x: number; y: number };
export function Foto({
  tipo,
  src,
  mudar,
  pendente,
}: {
  tipo: Tipo;
  src?: string;
  mudar: (v: string) => void;
  pendente?: (p: boolean) => void;
}) {
  const [erro, aviso] = useState(""),
    [ajuste, editar] = useState<Ajuste>(),
    [lendo, esperar] = useState(false);
  const input = useRef<HTMLInputElement>(null),
    ref = useRef<HTMLCanvasElement>(null);
  const { largura, altura, max, nome } = formatos[tipo];
  useEffect(() => {
    if (!ajuste || !ref.current) return;
    const { img, zoom, x, y } = ajuste,
      ctx = ref.current.getContext("2d");
    if (!ctx) {
      aviso("Não foi possível preparar a imagem.");
      return;
    }
    const { left, top, width, height } = corte(
      img.naturalWidth,
      img.naturalHeight,
      tipo,
      zoom,
      x,
      y,
    );
    ctx.fillStyle = "#131410";
    ctx.fillRect(0, 0, largura, altura);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, left, top, width, height, 0, 0, largura, altura);
  }, [ajuste, tipo, largura, altura]);
  async function carregar(file: File) {
    aviso("");
    if (
      !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
      file.size > 12 * 1024 * 1024
    ) {
      aviso("Escolha uma imagem JPG, PNG ou WebP de até 12 MB.");
      return;
    }
    esperar(true);
    pendente?.(true);
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      if (!img.naturalWidth || img.naturalWidth * img.naturalHeight > 48000000)
        throw Error();
      editar({ img, zoom: 1, x: 50, y: 50 });
    } catch {
      aviso("Não consegui abrir essa imagem. Tente outra menor.");
      pendente?.(false);
    } finally {
      URL.revokeObjectURL(url);
      esperar(false);
    }
  }
  function cancelar() {
    editar(undefined);
    aviso("");
    pendente?.(false);
  }
  return (
    <div className={"foto-editor " + tipo}>
      <input
        ref={input}
        hidden
        type="file"
        aria-label={"Arquivo de " + nome}
        accept="image/png,image/jpeg,image/webp"
        onChange={(e) => {
          const arquivo = e.target.files?.[0];
          e.target.value = "";
          if (arquivo) void carregar(arquivo);
        }}
      />
      {ajuste ? (
        <div className="corte">
          <canvas
            width={largura}
            height={altura}
            ref={ref}
            aria-label="Prévia do recorte"
          />
          {(["zoom", "x", "y"] as const).map((k, i) => (
            <label key={k}>
              {["Zoom", "Horizontal", "Vertical"][i]}
              <input
                type="range"
                min={i ? 0 : 1}
                max={i ? 100 : 4}
                step={i ? 1 : 0.05}
                value={ajuste[k]}
                onChange={(e) => editar({ ...ajuste, [k]: +e.target.value })}
              />
            </label>
          ))}
          <div className="actions">
            <button
              type="button"
              className="primary"
              onClick={() => {
                try {
                  mudar(comprimir(ref.current!, max));
                  cancelar();
                } catch (e) {
                  aviso((e as Error).message);
                }
              }}
            >
              <Crop />
              Aplicar recorte
            </button>
            <button type="button" onClick={cancelar}>
              Cancelar
            </button>
          </div>
        </div>
      ) : (
        <div className="actions">
          {imagemSegura(src) ? (
            <img className="miniatura" src={src} alt={"Prévia de " + nome} />
          ) : (
            tipo !== "capa" && (
              <div className="miniatura">
                <Camera />
              </div>
            )
          )}
          <button
            type="button"
            disabled={lendo}
            onClick={() => input.current?.click()}
          >
            <ImagePlus />
            {lendo ? "Abrindo…" : (src ? "Trocar " : "Adicionar ") + nome}
          </button>
          {src && (
            <ConfirmarAcao
              contexto={src}
              titulo={"Remover " + nome + "?"}
              aria-label={"Remover " + nome}
              executar={() => mudar("")}
            >
              <Trash2 />
            </ConfirmarAcao>
          )}
        </div>
      )}
      {erro && <p role="alert">{erro}</p>}
    </div>
  );
}
