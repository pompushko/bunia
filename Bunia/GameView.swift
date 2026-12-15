import SwiftUI
import WebKit
import AVFoundation

/// Показывает игру (Game/index.html) во весь экран, передаёт из неё вибрацию и команды Game Center.
struct GameView: UIViewRepresentable {
    func makeCoordinator() -> Coordinator { Coordinator() }

    func makeUIView(context: Context) -> WKWebView {
        // Звуки игры не перебивают музыку и слушаются беззвучного режима.
        try? AVAudioSession.sharedInstance().setCategory(.ambient)

        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        // JS: window.webkit.messageHandlers.haptic.postMessage("light" | "medium" | "heavy")
        config.userContentController.add(context.coordinator, name: "haptic")
        // JS: window.webkit.messageHandlers.gc.postMessage({cmd: ...}) — см. GameCenter.swift
        config.userContentController.add(context.coordinator, name: "gc")
        // JS: window.webkit.messageHandlers.share.postMessage({png: "<base64>"}) — карточка результата для сторис
        // (src/js/18-share.js) → системный лист «Поделиться»: сохранить в Фото, Instagram, Telegram…
        config.userContentController.add(context.coordinator, name: "share")
        // Языки iOS по порядку (Настройки → Основные → Язык и регион) → window.BUNIA_LANGS до загрузки игры.
        // Игра берёт первый, на который есть перевод (src/js/00-i18n.js), иначе английский; выбор в меню важнее.
        if let data = try? JSONSerialization.data(withJSONObject: Locale.preferredLanguages),
           let langs = String(data: data, encoding: .utf8) {
            config.userContentController.addUserScript(WKUserScript(
                source: "window.BUNIA_LANGS=\(langs);", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        #if DEBUG
        // Только Debug: строки из тестового режима игры (#test) → консоль Xcode / devicectl --console.
        config.userContentController.add(context.coordinator, name: "log")
        #endif

        let web = WKWebView(frame: .zero, configuration: config)
        web.isOpaque = false
        web.backgroundColor = UIColor(red: 0.114, green: 0.094, blue: 0.133, alpha: 1)
        web.scrollView.isScrollEnabled = false
        web.scrollView.bounces = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.navigationDelegate = context.coordinator
        #if DEBUG
        if #available(iOS 16.4, *) { web.isInspectable = true }
        #endif

        if let url = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "Game")
            ?? Bundle.main.url(forResource: "index", withExtension: "html") {
            web.loadFileURL(Self.withTestHash(url), allowingReadAccessTo: url.deletingLastPathComponent())
        }
        GameCenter.shared.web = web
        GameCenter.shared.authenticate()
        return web
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}

    /// Только Debug: аргумент запуска `-BuniaHash "test&seed=4242&mode=owners&auto&fps"` добавляется к адресу игры
    /// как хэш (тестовый режим, см. src/js/14-test.js). В Release всегда грузится обычная игра.
    static func withTestHash(_ url: URL) -> URL {
        #if DEBUG
        if let hash = UserDefaults.standard.string(forKey: "BuniaHash"), !hash.isEmpty,
           var parts = URLComponents(url: url, resolvingAgainstBaseURL: false) {
            parts.fragment = hash
            return parts.url ?? url
        }
        #endif
        return url
    }

    final class Coordinator: NSObject, WKScriptMessageHandler, WKNavigationDelegate {
        func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
            #if DEBUG
            if message.name == "log" {
                print("[bunia] \(message.body)")
                return
            }
            #endif
            if message.name == "gc" {
                GameCenter.shared.handle(message.body)
                return
            }
            if message.name == "share" {
                Self.share(message.body)
                return
            }
            let style: UIImpactFeedbackGenerator.FeedbackStyle
            switch message.body as? String {
            case "heavy": style = .heavy
            case "medium": style = .medium
            default: style = .light
            }
            UIImpactFeedbackGenerator(style: style).impactOccurred()
        }

        /// Картинка из игры (PNG в base64) → UIActivityViewController. Сеть не нужна; «Сохранить изображение»
        /// требует NSPhotoLibraryAddUsageDescription (только добавление в Фото, без чтения библиотеки).
        static func share(_ body: Any) {
            guard let dict = body as? [String: Any], let b64 = dict["png"] as? String,
                  let data = Data(base64Encoded: b64), let image = UIImage(data: data) else { return }
            let sheet = UIActivityViewController(activityItems: [image], applicationActivities: nil)
            GameCenter.shared.present(sheet)
        }

        func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
            GameCenter.shared.notifyJS()   // игра загрузилась — сообщить, вошёл ли игрок
        }
    }
}
