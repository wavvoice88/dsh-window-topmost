window.__ModuleLoader__.load({
  id: 'dsh-window-topmost',
  factory(require) {
    const React = require('react')
    const TOPMOST_API = 'http://127.0.0.1:38471'
    const LOCALE_NS = 'window-topmost'
    const MESSAGES = {
      "zh": {
        "topmost.on": "窗口置顶：开",
        "topmost.off": "窗口置顶：关",
        "topmost.onAria": "窗口置顶已开启，点击关闭",
        "topmost.offAria": "窗口置顶已关闭，点击开启",
        "topmost.onTitle": "窗口置顶：开。所有 DSH 窗口会保持在最上面；再点一下恢复普通。",
        "topmost.offTitle": "窗口置顶：关。点击后把所有 DSH 窗口钉在最上面；不点就不常驻。"
      },
      "en": {
        "topmost.on": "Always on top: On",
        "topmost.off": "Always on top: Off",
        "topmost.onAria": "Always on top on — click to turn off",
        "topmost.offAria": "Always on top off — click to turn on",
        "topmost.onTitle": "Always on top on. All DSH windows stay above other windows; click again to restore normal.",
        "topmost.offTitle": "Always on top off. Click to keep all DSH windows above other windows."
      },
      "ja": {
        "topmost.on": "常に最前面：オン",
        "topmost.off": "常に最前面：オフ",
        "topmost.onAria": "常に最前面はオンです。クリックでオフ。",
        "topmost.offAria": "常に最前面はオフです。クリックでオン。",
        "topmost.onTitle": "常に最前面：オン。すべての DSH ウィンドウを他のウィンドウより上に表示します。もう一度クリックすると元に戻ります。",
        "topmost.offTitle": "常に最前面：オフ。クリックするとすべての DSH ウィンドウを最前面に固定します。"
      },
      "es": {
        "topmost.on": "Siempre visible: Activada",
        "topmost.off": "Siempre visible: Desactivada",
        "topmost.onAria": "Siempre visible activada — haz clic para desactivarla",
        "topmost.offAria": "Siempre visible desactivada — haz clic para activarla",
        "topmost.onTitle": "Siempre visible activada. Todas las ventanas de DSH quedan por encima; haz clic de nuevo para volver a lo normal.",
        "topmost.offTitle": "Siempre visible desactivada. Haz clic para poner todas las ventanas de DSH por encima."
      },
      "fr": {
        "topmost.on": "Toujours au-dessus : Activé",
        "topmost.off": "Toujours au-dessus : Désactivé",
        "topmost.onAria": "Toujours au-dessus activé — cliquez pour désactiver",
        "topmost.offAria": "Toujours au-dessus désactivé — cliquez pour activer",
        "topmost.onTitle": "Toujours au-dessus activé. Les fenêtres DSH restent au-dessus des autres ; cliquez à nouveau pour revenir à la normale.",
        "topmost.offTitle": "Toujours au-dessus désactivé. Cliquez pour placer toutes les fenêtres DSH au-dessus."
      },
      "de": {
        "topmost.on": "Immer oben: An",
        "topmost.off": "Immer oben: Aus",
        "topmost.onAria": "Immer oben an — klicken zum Ausschalten",
        "topmost.offAria": "Immer oben aus — klicken zum Einschalten",
        "topmost.onTitle": "Immer oben an. Alle DSH-Fenster bleiben über anderen Fenstern; erneut klicken, um es auszuschalten.",
        "topmost.offTitle": "Immer oben aus. Klicken, um alle DSH-Fenster über anderen zu halten."
      },
      "ru": {
        "topmost.on": "Поверх всех окон: Вкл.",
        "topmost.off": "Поверх всех окон: Выкл.",
        "topmost.onAria": "Режим «поверх всех окон» включён — нажмите, чтобы выключить",
        "topmost.offAria": "Режим «поверх всех окон» выключен — нажмите, чтобы включить",
        "topmost.onTitle": "Окно поверх всех окон: включено. Все окна DSH остаются выше остальных; нажмите снова, чтобы вернуть обычный режим.",
        "topmost.offTitle": "Окно поверх всех окон: выключено. Нажмите, чтобы закрепить все окна DSH поверх остальных."
      },
      "pt": {
        "topmost.on": "Sempre no topo: Ligado",
        "topmost.off": "Sempre no topo: Desligado",
        "topmost.onAria": "Sempre no topo ligado — clique para desligar",
        "topmost.offAria": "Sempre no topo desligado — clique para ligar",
        "topmost.onTitle": "Sempre no topo ligado. Todas as janelas do DSH ficam acima das outras; clique novamente para voltar ao normal.",
        "topmost.offTitle": "Sempre no topo desligado. Clique para manter todas as janelas do DSH acima das outras."
      }
    }

    function WindowTopmost({ t }) {
      const [topmost, setTopmost] = React.useState(false)
      const [busy, setBusy] = React.useState(false)

      React.useEffect(() => {
        let alive = true
        const readTopmost = () => {
          fetch(TOPMOST_API + '/state')
            .then(response => response.json())
            .then(value => { if (alive && typeof value.enabled === 'boolean') setTopmost(value.enabled) })
            .catch(() => {})
        }
        readTopmost()
        const timer = window.setInterval(readTopmost, 5000)
        return () => {
          alive = false
          window.clearInterval(timer)
        }
      }, [])

      const toggleTopmost = () => {
        if (busy) return
        setBusy(true)
        fetch(TOPMOST_API + '/toggle', { method: 'POST' })
          .then(response => response.json())
          .then(value => { if (typeof value.enabled === 'boolean') setTopmost(value.enabled) })
          .catch(() => {})
          .finally(() => setBusy(false))
      }

      const translate = typeof t === 'function' ? t : (key) => (MESSAGES.en[key] ?? key)

      return React.createElement('div', {
        style: { display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '6px', padding: '0 10px 4px 0', flexShrink: 0, flexWrap: 'nowrap' },
      }, React.createElement('button', {
        type: 'button',
        'aria-pressed': topmost ? 'true' : 'false',
        'aria-label': topmost ? translate('topmost.onAria') : translate('topmost.offAria'),
        title: topmost ? translate('topmost.onTitle') : translate('topmost.offTitle'),
        disabled: busy,
        onClick: toggleTopmost,
        style: {
          font: 'inherit', fontSize: '12px', lineHeight: 1.4, color: 'inherit',
          background: topmost ? 'var(--dsw-alias-bg-brand-subtle, rgba(110,231,198,.12))' : 'transparent',
          border: '1px solid var(--dsw-alias-border-l1, rgba(128,128,128,.35))',
          borderRadius: '999px', padding: '2px 10px', cursor: 'pointer',
          opacity: topmost ? 0.95 : 0.65,
          whiteSpace: 'nowrap', flexShrink: 0,
        },
      }, topmost ? translate('topmost.on') : translate('topmost.off')))
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.inject(['slots', 'locale'], (scope) => {
          scope.effect(() => scope.locale.register(LOCALE_NS, MESSAGES))
          scope.slots.inject('conversation.composer.dock', () => scope.slots.register({
            name: 'conversation.composer.dock',
            id: 'window-topmost',
            order: 101,
            locale: LOCALE_NS,
          }, (props) => React.createElement(WindowTopmost, { ...props })))
        })
      },
    }
  },
})
