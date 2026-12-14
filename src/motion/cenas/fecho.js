// 6b · Fecho: a cabine à noite. No marco, as persianas descem uma depois da outra até a metade e encostam no
// painel de inscrição, um vidro fosco sobre a metade de baixo das janelas. O título e o painel entram juntos.
import gsap from 'gsap';
import { linhas, pecas } from '../split.js';
import { orbita, aplicar } from '../stage/rig.js';
import { ABERTURA, CONTORNO } from '../stage/janela.js';
import { ESPACO } from '../stage/cabine.js';
import { REDUZIDO } from '../ease.js';

// persiana com o pé no meio da abertura (onde começa o formulário)
const METADE = (0 - (-ABERTURA.b - 0.03)) / (ABERTURA.b - 0.085 - (-ABERTURA.b - 0.03));

export function cenaFecho(ctx) {
  const el = document.querySelector('.fecho');
  const form = el.querySelector('.form');
  const titulo = linhas(el.querySelector('.fecho__titulo'));
  const sub = linhas(el.querySelector('.fecho__sub'));
  const painel = pecas([form]);
  let fechou = false;

  // o formulário começa no quarto de baixo das janelas e ocupa a largura das três (no celular, a tela): as persianas
  // descem até o meio e a faixa da noite fica entre elas e o vidro fosco
  function posicionar() {
    const r = ctx.retJanelas;
    if (!r) return;
    const ppu = ctx.heroi.ppu;
    const larg = ctx.celular ? ctx.tam.w - 24 : (2 * ESPACO + 2 * CONTORNO.a) * ppu;
    el.style.setProperty('--form-x', `${r.left + r.width / 2 - larg / 2}px`);
    const alvo = r.top + r.height * (ctx.celular ? 0.74 : 0.76);
    // folga da barra do navegador no celular (--vb em tokens.css), medida num elemento de prova
    const prova = document.createElement('div');
    prova.style.cssText = 'position:absolute;visibility:hidden;height:var(--vb)';
    document.body.append(prova);
    const vb = prova.offsetHeight;
    prova.remove();
    const teto = ctx.tam.h - vb - (ctx.celular ? 14 : 24) - form.offsetHeight;
    el.style.setProperty('--form-y', `${Math.max(ctx.celular ? 150 : 0, Math.min(alvo, teto))}px`);
    el.style.setProperty('--form-w', `${larg}px`);
  }

  function persianas(descer, pulo) {
    const { cab } = ctx;
    cab.janelas.forEach((j, i) => {
      j._fecho = descer;
      gsap.killTweensOf(j, 'abre');
      const alvo = descer ? METADE : 1;
      if (pulo || REDUZIDO) j.abre = alvo;
      else gsap.to(j, { abre: alvo, duration: descer ? 1.5 : 0.8, ease: descer ? 'al-desce' : 'al-io', delay: descer ? i * 0.22 : 0 });
    });
  }

  // o painel não é formulário: a inscrição é no formulário oficial (Paperform), aberto pelos links do painel.
  // Ao abrir o link, as persianas sobem de novo, uma depois da outra, com o quique da abertura — a viagem começa.
  function abrirPersianas() {
    ctx.cab.janelas.forEach((j, i) => {
      gsap.killTweensOf(j, 'abre');
      if (REDUZIDO) { j.abre = 1; return; }
      gsap.to(j, { abre: 1, duration: 1.55, ease: 'al-quique', delay: 0.15 + i * 0.36 });
    });
  }
  form.querySelectorAll('a[href^="http"]').forEach((a) => a.addEventListener('click', abrirPersianas));

  return {
    id: 'fecho',
    telas: ctx.celular ? 0.9 : 0.8,
    marcos: [0.04],
    camada: el,
    vis: [-0.05, 1.6],
    set: 'cabine',
    posicionar,

    ligou(on) { if (on) posicionar(); },

    passo(i, antes, pulo) {
      fechou = i >= 1;
      persianas(fechou, pulo);
      if (fechou) { titulo.entrar(0.15); sub.entrar(0.3); painel.entrar(0.55); }
      else { titulo.sair(); sub.sair(); painel.sair(); }
    },

    atualizar(p, dt, ativa) {
      if (!ativa) return;
      const { cab, heroi } = ctx;
      aplicar(cab, { pos: [0, 0, heroi.L] }, orbita(ctx.mouse, ctx.t, heroi.L, REDUZIDO), 1, 1, heroi);
      cab.estado.noite = 1;
      cab.estado.vidro = 1;
      if (!fechou) cab.janelas.forEach((j) => { if (!gsap.isTweening(j)) j.abre = 1; });
      const v = cab.vista;
      v.dia.visible = false;
      v.noite.visible = true;
      v.descida.visible = false;
      for (const m of [v.fundoNoite, v.ceuNoite, v.pertoNoite, v.asa].filter(Boolean)) m.material.uniforms.uAlfa.value = 1;
      v.estrelas.material.uniforms.uAlfa.value = 1;
      // a luz da asa pulsa devagar (acende em 0,5 s, apaga em 0,9 s, a cada 2,4 s)
      const t = (ctx.t % 2.4) / 2.4;
      cab.estado.luzAsa = REDUZIDO ? 0.7 : t < 0.2 ? t / 0.2 : Math.max(0, 1 - (t - 0.2) / 0.38);
    },
  };
}
