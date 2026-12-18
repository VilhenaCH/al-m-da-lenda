import arquivo from "./audio/mesa.mp3?url";

export const opcoesSom = {
  dados: "Lançamento dos dados",
  explosao: "Explosão",
  sucesso: "Sucesso",
  falha: "Falha",
  critico: "20 natural e dupla explosão",
  pv: "Batimento",
  pa: "Fogueira",
};
export type Efeito = keyof typeof opcoesSom;
export const grupos = {
  somDados: "Dados",
  somExplosao: "Explosões",
  somResultado: "Resultados",
  somPontos: "PV e PA",
};
type Grupo = keyof typeof grupos;
type Selecao = Record<Grupo, boolean>;
const grupo: Record<Efeito, Grupo> = {
  dados: "somDados",
  explosao: "somExplosao",
  sucesso: "somResultado",
  falha: "somResultado",
  critico: "somResultado",
  pv: "somPontos",
  pa: "somPontos",
};

// Início e duração em segundos. As faixas têm 140 ms de silêncio entre si.
// As fontes das gravações e o processo de edição estão em CREDITOS-SONS.md.
const cortes = {
  dados: [
    [0, 0.67],
    [0.81, 0.67],
    [1.62, 0.67],
  ],
  explosao: [[2.43, 0.67]],
  sucesso: [[3.24, 1.36]],
  falha: [[4.74, 1.34]],
  critico: [[6.22, 1.71]],
  pv: [[8.07, 0.69]],
  pa: [[8.9, 1.08]],
} as const;

let decodificado: AudioBuffer | undefined;
let carregamento: Promise<AudioBuffer> | undefined;
function carregar(ctx: BaseAudioContext) {
  carregamento ??= fetch(arquivo)
    .then((res) => {
      if (!res.ok) throw Error("Áudio indisponível");
      return res.arrayBuffer();
    })
    .then((dados) => ctx.decodeAudioData(dados))
    .then((buffer) => (decodificado = buffer))
    .catch((erro) => {
      carregamento = undefined;
      throw erro;
    });
  return carregamento;
}

export class Sons {
  private ctx?: AudioContext;
  private ganho?: GainNode;
  private ativos = new Map<Efeito, () => void>();
  private vez = 0;
  constructor(
    private volume = 0,
    private selecao?: Selecao,
  ) {}

  preparar() {
    if (
      !this.volume ||
      carregamento ||
      typeof OfflineAudioContext === "undefined"
    )
      return;
    try {
      // Antes do primeiro toque só decodifica, sem abrir a saída do aparelho.
      void carregar(new OfflineAudioContext(1, 1, 32000)).catch(() => {});
    } catch {
      /* O primeiro gesto tenta novamente com o contexto normal. */
    }
  }

  ajustar(volume: number, selecao = this.selecao) {
    this.volume = volume;
    this.selecao = selecao;
    if (this.ganho) this.ganho.gain.value = volume / 100;
    if (!volume) this.parar();
    else
      for (const [efeito, parar] of this.ativos) {
        if (!this.ligado(efeito)) parar();
      }
  }
  private ligado(efeito: Efeito) {
    return this.selecao?.[grupo[efeito]] !== false;
  }

  // O contexto é desbloqueado pelo próprio toque, inclusive no celular.
  ativar() {
    if (!this.volume || typeof AudioContext === "undefined") return false;
    try {
      if (!this.ctx || this.ctx.state === "closed") {
        const ctx = new AudioContext({ latencyHint: "interactive" });
        const ganho = ctx.createGain();
        ganho.gain.value = this.volume / 100;
        ganho.connect(ctx.destination);
        this.ctx = ctx;
        this.ganho = ganho;
      }
      if (this.ctx.state !== "running")
        void this.ctx.resume().catch(() => this.parar());
      return true;
    } catch {
      return false;
    }
  }

  tocar(efeito: Efeito, atraso = 0, erroAmostra?: () => void) {
    const ctx = this.ctx,
      ganho = this.ganho;
    if (!ctx || !ganho || !this.volume || document.hidden) return;
    // O botão Testar permite ouvir uma categoria antes de habilitá-la.
    if (!erroAmostra && !this.ligado(efeito)) return;
    const [inicio, duracao] =
      cortes[efeito][efeito === "dados" ? this.vez++ % cortes.dados.length : 0];
    const quando = ctx.currentTime + atraso;
    this.ativos.get(efeito)?.();
    let fonte: AudioBufferSourceNode | undefined;
    const limpar = () => {
      if (this.ativos.get(efeito) === parar) this.ativos.delete(efeito);
    };
    const parar = () => {
      limpar();
      if (fonte) {
        fonte.stop();
        fonte = undefined;
      }
    };
    this.ativos.set(efeito, parar);
    const iniciar = (buffer: AudioBuffer) => {
      if (this.ativos.get(efeito) !== parar) return;
      if (document.hidden || (!erroAmostra && ctx.currentTime - quando > 0.25))
        return limpar();
      const no = ctx.createBufferSource();
      no.buffer = buffer;
      no.connect(ganho);
      no.onended = limpar;
      no.start(Math.max(quando, ctx.currentTime), inicio, duracao);
      fonte = no;
    };
    const falha = () => {
      if (this.ativos.get(efeito) === parar) erroAmostra?.();
      limpar();
    };
    if (decodificado) {
      try {
        iniciar(decodificado);
      } catch {
        falha();
      }
    } else void carregar(ctx).then(iniciar).catch(falha);
    return parar;
  }

  gesto(efeito: Efeito) {
    if (this.ativar()) this.tocar(efeito);
  }
  parar() {
    for (const parar of this.ativos.values()) parar();
    this.ativos.clear();
  }
  fechar() {
    this.parar();
    if (this.ctx && this.ctx.state !== "closed")
      void this.ctx.close().catch(() => {});
    this.ctx = undefined;
    this.ganho = undefined;
  }
}
