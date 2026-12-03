import React from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Scale,
  ShieldCheck,
  Users,
  Feather,
  MessageSquareLock,
  FileText,
  Layers,
  AlertTriangle,
  CheckCircle2,
  Compass,
  Award,
  ArrowRight,
  ScrollText,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const TermsPage: React.FC = () => {
  const { settings } = useApp();

  const definitions = [
    {
      term: 'VERITAS & LITTERAE',
      meaning:
        'Casa editorial comunitária dedicada a resenhas de livros, artigos reflexivos, séries de estudo e debates à luz da tradição reformada.',
    },
    {
      term: 'Scriptorium',
      meaning:
        'Estúdio de escrita integrado da plataforma (/escrever), onde colaboradores redigem textos com formatação, citações e pré-visualização antes de enviar para revisão.',
    },
    {
      term: 'Cátedras Temáticas',
      meaning:
        'As grandes áreas do conhecimento que organizam o acervo (como Teologia, Literatura Clássica, Educação e Filosofia/História), cada uma com foco e lema próprios.',
    },
    {
      term: 'Séries & Cadernos',
      meaning:
        'Coleções sequenciais de notas de leitura ou estudos guiados por capítulos, ideais para acompanhar obras extensas ou temas progressivos.',
    },
    {
      term: 'Colóquios & Discussões',
      meaning:
        'Espaço de diálogo aberto para perguntas, teses e argumentação respeitosa entre membros da comunidade.',
    },
    {
      term: 'Status Editorial (Pendente / Aprovado / Reprovado)',
      meaning:
        'Estado de curadoria de cada publicação: Pendente aguarda análise da moderação; Aprovado fica visível no acervo público; Reprovado indica recusa ou necessidade de ajustes.',
    },
  ];

  const roles = [
    {
      role: 'LEITOR / MEMBRO',
      desc: 'Pode ler todo o acervo público, comentar com citações, votar em tópicos, seguir outros membros, receber notificações e trocar mensagens privadas conforme as regras de privacidade.',
    },
    {
      role: 'COLABORADOR / AUTOR',
      desc: 'Além das ações de leitura e diálogo, submete resenhas, artigos e ensaios pelo Scriptorium e acompanha o histórico de aprovação dos seus textos.',
    },
    {
      role: 'MODERADOR',
      desc: 'Responsável por revisar a fila de publicações pendentes, analisar sinalizações da comunidade, manter o decoro nos debates e registrar justificativas em remoções.',
    },
    {
      role: 'ADMINISTRADOR',
      desc: 'Responsável pela governança técnica e editorial, gestão de papéis (RBAC), configurações da plataforma e auditoria dos logs do sistema.',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8 sm:space-y-10">
      {/* Cabeçalho Institucional */}
      <header className="rounded-2xl border border-parchment-deep dark:border-slateDark-border bg-gradient-to-br from-parchment-warm via-parchment to-parchment-deep/35 dark:from-slateDark-card dark:via-slateDark-bg dark:to-slateDark-elevated p-5 sm:p-8 lg:p-10 shadow-editorial space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-burgundy/10 dark:bg-gold/15 border border-burgundy/20 dark:border-gold/30 text-burgundy dark:text-gold text-[11px] font-bold tracking-[0.18em] uppercase">
          <ScrollText className="w-3.5 h-3.5" />
          <span>Transparência, Termos &amp; Diretrizes</span>
        </div>

        <h1 className="font-serif text-2xl sm:text-4xl font-bold text-ink dark:text-slateDark-text leading-tight">
          Termos de Uso, Definições &amp; Política Editorial
        </h1>

        <p className="font-literary text-base sm:text-lg text-ink-secondary dark:text-slateDark-muted leading-relaxed max-w-3xl">
          Este documento explica de forma clara quem criou o projeto, para que serve a
          plataforma, o significado dos seus termos internos, como funciona a curadoria e
          quais são as regras de moderação, privacidade e convivência.
        </p>

        {/* Sumário de Navegação Rápida */}
        <nav className="pt-2 flex flex-wrap gap-2 text-xs">
          {[
            { href: '#quem-criou', label: '1. Quem Criou' },
            { href: '#para-que-serve', label: '2. Para Que Serve' },
            { href: '#definicoes', label: '3. Termos e Definições' },
            { href: '#moderacao', label: '4. Como Funciona a Moderação' },
            { href: '#privacidade-chat', label: '5. Privacidade & Chat' },
            { href: '#direitos-termos', label: '6. Direitos & Responsabilidades' },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="px-3 py-1.5 rounded-md bg-parchment dark:bg-slateDark-elevated border border-parchment-deep dark:border-slateDark-border text-ink dark:text-slateDark-text font-semibold hover:border-burgundy dark:hover:border-gold transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </header>

      {/* 1. QUEM CRIOU */}
      <section
        id="quem-criou"
        className="scroll-mt-24 rounded-xl border border-parchment-deep dark:border-slateDark-border bg-parchment-warm/70 dark:bg-slateDark-card p-5 sm:p-7 space-y-4 shadow-editorial"
      >
        <div className="flex items-center gap-2.5 border-b border-parchment-deep dark:border-slateDark-border pb-3">
          <Compass className="w-5 h-5 text-burgundy dark:text-gold shrink-0" />
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-ink dark:text-slateDark-text">
            1. Quem Criou e Mantém a Plataforma
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-ink-secondary dark:text-slateDark-muted leading-relaxed">
          <div className="space-y-2.5">
            <p>
              O <strong className="text-ink dark:text-slateDark-text">VERITAS &amp; LITTERAE</strong>{' '}
              foi idealizado e desenvolvido por{' '}
              <strong className="text-ink dark:text-slateDark-text">Kauã Nogueira</strong>{' '}
              como uma iniciativa independente de publicação literária, teológica e
              educacional.
            </p>
            <p>
              O projeto nasceu da necessidade de oferecer um espaço sereno na web — longe do
              ruído algorítmico e da superficialidade das redes sociais comuns — onde
              leitores possam registrar resenhas cuidadas, estudar obras clássicas em
              sequência e dialogar com respeito.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-parchment dark:bg-slateDark-elevated border border-parchment-deep dark:border-slateDark-border space-y-2 text-xs sm:text-sm">
            <h3 className="font-serif font-bold text-ink dark:text-slateDark-text flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-forest dark:text-emerald-400" />
              <span>Independência &amp; Transparência de Afiliados</span>
            </h3>
            <p className="text-xs leading-relaxed">
              {settings.default_affiliate_disclaimer}
            </p>
            <p className="font-mono text-[11px] text-ink-muted dark:text-slateDark-muted">
              Identificador editorial de indicação: <strong>{settings.amazon_associate_tag}</strong>
            </p>
          </div>
        </div>
      </section>

      {/* 2. PARA QUE SERVE */}
      <section
        id="para-que-serve"
        className="scroll-mt-24 rounded-xl border border-parchment-deep dark:border-slateDark-border bg-parchment-warm/70 dark:bg-slateDark-card p-5 sm:p-7 space-y-4 shadow-editorial"
      >
        <div className="flex items-center gap-2.5 border-b border-parchment-deep dark:border-slateDark-border pb-3">
          <BookOpen className="w-5 h-5 text-burgundy dark:text-gold shrink-0" />
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-ink dark:text-slateDark-text">
            2. Para Que Serve o Site
          </h2>
        </div>

        <p className="text-sm text-ink-secondary dark:text-slateDark-muted leading-relaxed">
          A plataforma funciona simultaneamente como revista comunitária, caderno de estudos
          e fórum de leitura à luz da tradição reformada. Seus quatro pilares são:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="p-4 rounded-lg bg-parchment dark:bg-slateDark-elevated border border-parchment-deep/80 dark:border-slateDark-border space-y-1">
            <h3 className="font-serif font-bold text-base text-ink dark:text-slateDark-text flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-burgundy dark:text-gold" />
              <span>Resenhas Críticas de Obras</span>
            </h3>
            <p className="text-xs sm:text-sm text-ink-secondary dark:text-slateDark-muted leading-relaxed">
              Avaliações meditadas sobre livros, autores, contexto histórico, citações
              notáveis e recomendação de leitura.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-parchment dark:bg-slateDark-elevated border border-parchment-deep/80 dark:border-slateDark-border space-y-1">
            <h3 className="font-serif font-bold text-base text-ink dark:text-slateDark-text flex items-center gap-2">
              <FileText className="w-4 h-4 text-burgundy dark:text-gold" />
              <span>Artigos &amp; Pesquisas</span>
            </h3>
            <p className="text-xs sm:text-sm text-ink-secondary dark:text-slateDark-muted leading-relaxed">
              Ensaios temáticos sobre teologia, filosofia, cultura, história da igreja e
              educação cristã clássica.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-parchment dark:bg-slateDark-elevated border border-parchment-deep/80 dark:border-slateDark-border space-y-1">
            <h3 className="font-serif font-bold text-base text-ink dark:text-slateDark-text flex items-center gap-2">
              <Layers className="w-4 h-4 text-burgundy dark:text-gold" />
              <span>Séries &amp; Cadernos Sequenciais</span>
            </h3>
            <p className="text-xs sm:text-sm text-ink-secondary dark:text-slateDark-muted leading-relaxed">
              Leituras comentadas por capítulos ou seções, permitindo acompanhar estudos
              contínuos em ordem cronológica.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-parchment dark:bg-slateDark-elevated border border-parchment-deep/80 dark:border-slateDark-border space-y-1">
            <h3 className="font-serif font-bold text-base text-ink dark:text-slateDark-text flex items-center gap-2">
              <Users className="w-4 h-4 text-burgundy dark:text-gold" />
              <span>Comunidade, Colóquios &amp; Chat</span>
            </h3>
            <p className="text-xs sm:text-sm text-ink-secondary dark:text-slateDark-muted leading-relaxed">
              Discussões nos comentários, tópicos de debate, sistema de seguidores,
              notificações de atividade e chat privado protegido.
            </p>
          </div>
        </div>
      </section>

      {/* 3. DEFINIÇÕES & GLOSSÁRIO */}
      <section
        id="definicoes"
        className="scroll-mt-24 rounded-xl border border-parchment-deep dark:border-slateDark-border bg-parchment-warm/70 dark:bg-slateDark-card p-5 sm:p-7 space-y-5 shadow-editorial"
      >
        <div className="flex items-center gap-2.5 border-b border-parchment-deep dark:border-slateDark-border pb-3">
          <Feather className="w-5 h-5 text-burgundy dark:text-gold shrink-0" />
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-ink dark:text-slateDark-text">
            3. Termos e Definições da Casa
          </h2>
        </div>

        <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {definitions.map((item) => (
            <div
              key={item.term}
              className="p-4 rounded-lg bg-parchment dark:bg-slateDark-elevated border border-parchment-deep/80 dark:border-slateDark-border space-y-1.5"
            >
              <dt className="font-serif font-bold text-sm sm:text-base text-burgundy dark:text-gold">
                {item.term}
              </dt>
              <dd className="text-xs sm:text-sm text-ink-secondary dark:text-slateDark-muted leading-relaxed">
                {item.meaning}
              </dd>
            </div>
          ))}
        </dl>

        <div className="pt-2 space-y-3">
          <h3 className="font-serif font-bold text-base sm:text-lg text-ink dark:text-slateDark-text flex items-center gap-2">
            <Award className="w-4 h-4 text-burgundy dark:text-gold" />
            <span>Papéis e Permissões (RBAC)</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {roles.map((r) => (
              <div
                key={r.role}
                className="p-3.5 rounded-lg border border-parchment-deep/80 dark:border-slateDark-border bg-parchment/70 dark:bg-slateDark-bg/50 space-y-1"
              >
                <span className="inline-block px-2 py-0.5 rounded bg-burgundy/10 dark:bg-gold/15 text-burgundy dark:text-gold text-[10px] font-bold tracking-wider uppercase">
                  {r.role}
                </span>
                <p className="text-xs text-ink-secondary dark:text-slateDark-muted leading-relaxed">
                  {r.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. COMO A MODERAÇÃO FUNCIONA */}
      <section
        id="moderacao"
        className="scroll-mt-24 rounded-xl border border-parchment-deep dark:border-slateDark-border bg-parchment-warm/70 dark:bg-slateDark-card p-5 sm:p-7 space-y-5 shadow-editorial"
      >
        <div className="flex items-center gap-2.5 border-b border-parchment-deep dark:border-slateDark-border pb-3">
          <Scale className="w-5 h-5 text-burgundy dark:text-gold shrink-0" />
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-ink dark:text-slateDark-text">
            4. Como Funciona a Moderação
          </h2>
        </div>

        <div className="space-y-4 text-xs sm:text-sm text-ink-secondary dark:text-slateDark-muted leading-relaxed">
          <div className="p-4 rounded-lg bg-parchment dark:bg-slateDark-elevated border border-parchment-deep/80 dark:border-slateDark-border space-y-2">
            <h3 className="font-serif font-bold text-base text-ink dark:text-slateDark-text">
              A. Fluxo de Revisão Prévia (Curadoria Editorial)
            </h3>
            <p>
              Toda nova publicação enviada (resenha, artigo ou tópico de debate) entra na{' '}
              <strong className="text-ink dark:text-slateDark-text">fila de revisão da moderação</strong>{' '}
              com status <code className="px-1.5 py-0.5 rounded bg-parchment-warm dark:bg-slateDark-card">PENDENTE</code>.
              Enquanto está em análise, o texto fica visível para o próprio autor e para a
              equipe de moderação. Assim que aprovado, passa a compor o acervo público e o
              autor recebe uma notificação.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-parchment dark:bg-slateDark-elevated border border-parchment-deep/80 dark:border-slateDark-border space-y-2">
              <h3 className="font-serif font-bold text-base text-forest dark:text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>O que é incentivado</span>
              </h3>
              <ul className="space-y-1.5 list-disc pl-4">
                <li>Leitura atenta, citações fiéis às fontes e referências claras.</li>
                <li>Discordância respeitosa focada em argumentos, nunca em ataques pessoais.</li>
                <li>Textos bem estruturados que contribuam para edificação e estudo.</li>
                <li>Uso adequado das cátedras temáticas e identificação de obras.</li>
              </ul>
            </div>

            <div className="p-4 rounded-lg bg-parchment dark:bg-slateDark-elevated border border-parchment-deep/80 dark:border-slateDark-border space-y-2">
              <h3 className="font-serif font-bold text-base text-red-700 dark:text-red-300 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>O que não é permitido</span>
              </h3>
              <ul className="space-y-1.5 list-disc pl-4">
                <li>Ofensas pessoais, difamação, assédio ou hostilidade contra membros.</li>
                <li>Plágio, atribuição falsa de autoria ou desinformação deliberada.</li>
                <li>Spam comercial, autopromoção abusiva ou links maliciosos.</li>
                <li>Conteúdo ilícito, pornográfico ou incompatível com o decoro da casa.</li>
              </ul>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-parchment dark:bg-slateDark-elevated border border-parchment-deep/80 dark:border-slateDark-border space-y-2">
            <h3 className="font-serif font-bold text-base text-ink dark:text-slateDark-text">
              B. Sinalizações da Comunidade, Remoções e Auditoria
            </h3>
            <ul className="space-y-1.5 list-disc pl-4">
              <li>
                <strong>Sinalização (Flag):</strong> qualquer usuário autenticado pode
                reportar publicações, debates ou comentários que violem estas diretrizes.
              </li>
              <li>
                <strong>Justificativa Obrigatória:</strong> reprovações ou remoções feitas
                pela moderação registram o motivo da decisão e notificam o autor na central
                de notificações.
              </li>
              <li>
                <strong>Registro em Logs:</strong> ações administrativas (moderação,
                alteração de papéis e suspensões de conta) ficam registradas para auditoria
                interna da administração.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 5. PRIVACIDADE & CHAT */}
      <section
        id="privacidade-chat"
        className="scroll-mt-24 rounded-xl border border-parchment-deep dark:border-slateDark-border bg-parchment-warm/70 dark:bg-slateDark-card p-5 sm:p-7 space-y-4 shadow-editorial"
      >
        <div className="flex items-center gap-2.5 border-b border-parchment-deep dark:border-slateDark-border pb-3">
          <MessageSquareLock className="w-5 h-5 text-burgundy dark:text-gold shrink-0" />
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-ink dark:text-slateDark-text">
            5. Privacidade no Chat Privado e Notificações
          </h2>
        </div>

        <div className="space-y-3 text-xs sm:text-sm text-ink-secondary dark:text-slateDark-muted leading-relaxed">
          <p>
            Para evitar mensagens indesejadas, cada conta conta com controle explícito de
            quem pode iniciar uma conversa privada (<code className="px-1.5 py-0.5 rounded bg-parchment dark:bg-slateDark-elevated">dm_policy</code>),
            configurável a qualquer momento em{' '}
            <Link to="/perfil" className="font-semibold text-burgundy dark:text-gold hover:underline">
              Meu Perfil
            </Link>:
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <li className="p-3.5 rounded-lg bg-parchment dark:bg-slateDark-elevated border border-parchment-deep/80 dark:border-slateDark-border">
              <strong className="block font-serif text-sm text-ink dark:text-slateDark-text mb-1">
                Seguidores Mútuos (Padrão)
              </strong>
              <span>
                Somente pessoas que você segue e que também seguem você de volta podem
                enviar mensagens diretas.
              </span>
            </li>
            <li className="p-3.5 rounded-lg bg-parchment dark:bg-slateDark-elevated border border-parchment-deep/80 dark:border-slateDark-border">
              <strong className="block font-serif text-sm text-ink dark:text-slateDark-text mb-1">
                Meus Seguidores
              </strong>
              <span>
                Qualquer membro que siga o seu perfil pode iniciar conversa com você.
              </span>
            </li>
            <li className="p-3.5 rounded-lg bg-parchment dark:bg-slateDark-elevated border border-parchment-deep/80 dark:border-slateDark-border">
              <strong className="block font-serif text-sm text-ink dark:text-slateDark-text mb-1">
                Todos os Membros
              </strong>
              <span>
                Permite que qualquer leitor autenticado da comunidade entre em contato.
              </span>
            </li>
          </ul>
          <p className="text-xs">
            Em casos excepcionais de atendimento ou moderação, moderadores e administradores
            podem enviar aviso administrativo explícito, devidamente identificado.
          </p>
        </div>
      </section>

      {/* 6. DIREITOS, AUTORIA & RESPONSABILIDADES */}
      <section
        id="direitos-termos"
        className="scroll-mt-24 rounded-xl border border-parchment-deep dark:border-slateDark-border bg-parchment-warm/70 dark:bg-slateDark-card p-5 sm:p-7 space-y-4 shadow-editorial"
      >
        <div className="flex items-center gap-2.5 border-b border-parchment-deep dark:border-slateDark-border pb-3">
          <ShieldCheck className="w-5 h-5 text-burgundy dark:text-gold shrink-0" />
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-ink dark:text-slateDark-text">
            6. Direitos Autorais, Dados e Termos Gerais
          </h2>
        </div>

        <div className="space-y-3 text-xs sm:text-sm text-ink-secondary dark:text-slateDark-muted leading-relaxed">
          <p>
            <strong className="text-ink dark:text-slateDark-text">Autoria dos textos:</strong>{' '}
            cada colaborador mantém a titularidade intelectual sobre suas resenhas, artigos e
            comentários originais. Ao publicar no VERITAS &amp; LITTERAE, o autor concede
            autorização não exclusiva para exibição, indexação interna e citação dentro da
            comunidade.
          </p>
          <p>
            <strong className="text-ink dark:text-slateDark-text">Responsabilidade pelo conteúdo:</strong>{' '}
            opiniões expressas em resenhas, ensaios e debates refletem o entendimento de seus
            respectivos autores, cabendo à moderação zelar pelo cumprimento destas diretrizes
            editoriais e de convivência.
          </p>
          <p>
            <strong className="text-ink dark:text-slateDark-text">Dados de conta e perfil:</strong>{' '}
            informações cadastrais, biografia, imagens de capa/perfil e preferências de
            privacidade são utilizadas exclusivamente para o funcionamento da plataforma e
            podem ser atualizadas pelo usuário no seu perfil.
          </p>
        </div>

        <div className="pt-3 border-t border-parchment-deep dark:border-slateDark-border flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-ink-muted dark:text-slateDark-muted">
            Pronto para participar da comunidade?
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-parchment-deep dark:border-slateDark-border bg-parchment dark:bg-slateDark-elevated text-xs font-semibold text-ink dark:text-slateDark-text hover:border-burgundy"
            >
              <span>Voltar ao Início</span>
            </Link>
            <Link
              to="/escrever"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-burgundy hover:bg-burgundy-hover dark:bg-gold dark:hover:bg-gold-light text-parchment dark:text-slateDark-bg text-xs font-semibold"
            >
              <span>Publicar no Scriptorium</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
