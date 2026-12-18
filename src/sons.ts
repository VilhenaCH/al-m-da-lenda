// Efeitos originais em mono. A síntese usa uma semente própria, sem tocar no
// sorteio do jogo. Os pequenos buffers são reutilizados durante a sessão.
export type Efeito =
  "dados" | "explosao" | "sucesso" | "falha" | "critico" | "pv" | "pa" | "aba";
const taxa = 24000;
const duracao = {
  dados: 0.29,
  explosao: 0.35,
  sucesso: 0.66,
  falha: 0.54,
  critico: 0.92,
  pv: 0.31,
  pa: 0.24,
  aba: 0.105,
};

export function sintetizar(efeito: Efeito) {
  const pcm = new Float32Array(Math.ceil(taxa * duracao[efeito]));
  let semente = 317;
  // Parcial com ataque curto, decaimento exponencial e queda opcional de altura.
  function nota(
    inicio: number,
    hz: number,
    volume: number,
    cauda: number,
    queda = 0,
  ) {
    const offset = Math.round(inicio * taxa);
    for (
      let i = offset;
      i < Math.min(pcm.length, offset + 6 * cauda * taxa);
      i++
    ) {
      const t = (i - offset) / taxa;
      const fase = hz * t + queda * 0.032 * (1 - Math.exp(-t / 0.032));
      pcm[i] +=
        volume *
        Math.min(1, t * 900) *
        Math.exp(-t / cauda) *
        Math.sin(2 * Math.PI * fase);
    }
  }
  function ruido(
    inicio: number,
    volume: number,
    cauda: number,
    filtro: number,
  ) {
    const offset = Math.round(inicio * taxa);
    let baixo = 0;
    for (
      let i = offset;
      i < Math.min(pcm.length, offset + 6 * cauda * taxa);
      i++
    ) {
      semente = (Math.imul(1664525, semente) + 1013904223) >>> 0;
      baixo += filtro * (semente / 2147483648 - 1 - baixo);
      const t = (i - offset) / taxa;
      pcm[i] += volume * baixo * Math.min(1, t * 1800) * Math.exp(-t / cauda);
    }
  }
  function madeira(t: number, f: number, v: number) {
    ruido(t, v * 1.35, 0.006, 0.72);
    ruido(t + 0.003, v * 0.62, 0.017, 0.24);
    nota(t, f, v * 0.22, 0.007);
    nota(t, f * 3.14, v * 0.35, 0.004);
    nota(t, f * 5.3, v * 0.24, 0.003);
    nota(t, 172, v * 0.28, 0.023);
    nota(t, 272, v * 0.18, 0.012);
  }
  function sino(t: number, f: number, v: number) {
    nota(t, f / 2, v * 0.52, 0.16);
    nota(t, f, v * 0.8, 0.134);
    nota(t, f * 1.006, v * 0.27, 0.18);
    nota(t, f * 2.005, v * 0.35, 0.093);
    nota(t, f * 3.52, v * 0.19, 0.095);
    nota(t, f * 5.12, v * 0.13, 0.07);
  }
  switch (efeito) {
    case "dados":
      madeira(0, 413, 0.82);
      madeira(0.031, 554, 0.62);
      madeira(0.099, 487, 0.75);
      madeira(0.137, 610, 0.5);
      madeira(0.186, 446, 0.41);
      madeira(0.215, 531, 0.27);
      break;
    case "explosao":
      ruido(0, 0.94, 0.06, 0.22);
      nota(0, 85, 0.44, 0.083, 101);
      madeira(0.022, 392, 0.75);
      madeira(0.077, 632, 0.49);
      nota(0.038, 1175, 0.15, 0.074);
      break;
    case "critico":
    case "sucesso":
      sino(0, 293.66, 0.35);
      sino(0.084, 440, 0.29);
      if (efeito === "critico") {
        sino(0.165, 587.33, 0.28);
        sino(0.243, 880, 0.17);
      }
      break;
    case "falha":
      nota(0, 147, 0.38, 0.129, 37);
      nota(0.093, 110, 0.33, 0.111, 21);
      nota(0.093, 220, 0.18, 0.073);
      ruido(0, 0.44, 0.09, 0.07);
      break;
    case "pv":
      nota(0, 104, 0.48, 0.043, 46);
      nota(0.126, 89, 0.36, 0.046, 60);
      nota(0.13, 178, 0.13, 0.032);
      break;
    case "pa":
      ruido(0, 0.62, 0.064, 0.32);
      nota(0, 392, 0.14, 0.032, -175);
      ruido(0.051, 0.49, 0.012, 0.81);
      ruido(0.092, 0.32, 0.008, 0.94);
      break;
    case "aba":
      ruido(0, 0.25, 0.026, 0.49);
      madeira(0.018, 325, 0.24);
      break;
  }
  for (let i = 0; i < pcm.length; i++)
    pcm[i] = Math.tanh(pcm[i]) * Math.min(1, (pcm.length - 1 - i) / 240);
  return pcm;
}

export class Sons {
  private ctx?: AudioContext;
  private ganho?: GainNode;
  private buffers = new Map<Efeito, AudioBuffer>();
  private fontes = new Set<AudioBufferSourceNode>();
  constructor(private volume = 0) {}

  ajustar(volume: number) {
    this.volume = volume;
    if (this.ganho) this.ganho.gain.value = volume / 100;
    if (!volume) this.parar();
  }

  // Chamado no gesto do jogador, antes de qualquer espera por rede ou animação.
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

  tocar(efeito: Efeito, atraso = 0) {
    const ctx = this.ctx;
    if (!ctx || !this.ganho || !this.volume || document.hidden) return;
    try {
      let buffer = this.buffers.get(efeito);
      if (!buffer) {
        const dados = sintetizar(efeito);
        buffer = ctx.createBuffer(1, dados.length, taxa);
        buffer.getChannelData(0).set(dados);
        this.buffers.set(efeito, buffer);
      }
      const fonte = ctx.createBufferSource();
      fonte.buffer = buffer;
      fonte.connect(this.ganho);
      fonte.onended = () => this.fontes.delete(fonte);
      fonte.start(ctx.currentTime + atraso);
      this.fontes.add(fonte);
      return () => {
        if (this.fontes.delete(fonte)) fonte.stop();
      };
    } catch {
      // O jogo continua mesmo quando o navegador bloqueia o áudio.
    }
  }
  gesto(efeito: Efeito) {
    if (this.ativar()) this.tocar(efeito);
  }
  parar() {
    for (const fonte of this.fontes) fonte.stop();
    this.fontes.clear();
  }
  fechar() {
    this.parar();
    if (this.ctx && this.ctx.state !== "closed")
      void this.ctx.close().catch(() => {});
    this.ctx = undefined;
    this.buffers.clear();
  }
}
