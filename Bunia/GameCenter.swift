import GameKit
import WebKit
import UIKit

/// Связь игры (JS в WKWebView) с Game Center.
/// JS: window.webkit.messageHandlers.gc.postMessage({cmd: ..., ...})
///   {cmd:"submit",  id:"bunia.time.classic", value: 12345}   — рекорд в таблицу
///   {cmd:"achieve", id:"bunia.ach.poke", pct: 100}             — достижение
///   {cmd:"show",    what:"dashboard" | "achievements" | "lb:<id>"} — экран Game Center
///   {cmd:"status"}                                             — повторно сообщить статус входа
/// Swift → JS: window.onGameCenter(isAuthenticated, displayName)
final class GameCenter: NSObject, GKGameCenterControllerDelegate {
    static let shared = GameCenter()
    weak var web: WKWebView?
    private var started = false

    func authenticate() {
        guard !started else { notifyJS(); return }
        started = true
        GKLocalPlayer.local.authenticateHandler = { [weak self] viewController, _ in
            if let viewController {
                self?.present(viewController)
                return
            }
            if GKLocalPlayer.local.isAuthenticated {
                GKAccessPoint.shared.isActive = false   // своя кнопка в меню игры, плавающий значок не нужен
            }
            self?.notifyJS()
        }
    }

    func notifyJS() {
        let ok = GKLocalPlayer.local.isAuthenticated
        let name = ok ? GKLocalPlayer.local.displayName : ""
        let safe = (try? String(data: JSONSerialization.data(withJSONObject: [name]), encoding: .utf8)) ?? "[\"\"]"
        DispatchQueue.main.async {
            self.web?.evaluateJavaScript("window.onGameCenter && window.onGameCenter(\(ok), \(safe)[0])")
        }
    }

    func handle(_ body: Any) {
        guard let msg = body as? [String: Any], let cmd = msg["cmd"] as? String else { return }
        switch cmd {
        case "submit":
            guard GKLocalPlayer.local.isAuthenticated,
                  let id = msg["id"] as? String,
                  let value = (msg["value"] as? NSNumber)?.intValue else { return }
            Task {
                try? await GKLeaderboard.submitScore(value, context: 0, player: GKLocalPlayer.local, leaderboardIDs: [id])
            }
        case "achieve":
            guard GKLocalPlayer.local.isAuthenticated, let id = msg["id"] as? String else { return }
            let achievement = GKAchievement(identifier: id)
            achievement.percentComplete = (msg["pct"] as? NSNumber)?.doubleValue ?? 100
            achievement.showsCompletionBanner = false   // игра показывает свою плашку
            GKAchievement.report([achievement]) { _ in }
        case "show":
            guard GKLocalPlayer.local.isAuthenticated else {
                started = false
                authenticate()
                return
            }
            let what = msg["what"] as? String ?? "dashboard"
            let vc: GKGameCenterViewController
            if what.hasPrefix("lb:") {
                vc = GKGameCenterViewController(leaderboardID: String(what.dropFirst(3)), playerScope: .global, timeScope: .allTime)
            } else if what == "achievements" {
                vc = GKGameCenterViewController(state: .achievements)
            } else {
                vc = GKGameCenterViewController(state: .dashboard)
            }
            vc.gameCenterDelegate = self
            present(vc)
        case "status":
            notifyJS()
        default:
            break
        }
    }

    func gameCenterViewControllerDidFinish(_ gameCenterViewController: GKGameCenterViewController) {
        gameCenterViewController.dismiss(animated: true)
    }

    /// Показать экран поверх игры (Game Center, лист «Поделиться» из GameView). На iPad лист — поповер по центру.
    func present(_ vc: UIViewController) {
        DispatchQueue.main.async {
            guard var top = UIApplication.shared.connectedScenes
                .compactMap({ ($0 as? UIWindowScene)?.keyWindow?.rootViewController }).first else { return }
            while let next = top.presentedViewController { top = next }
            if let pop = vc.popoverPresentationController {
                pop.sourceView = top.view
                pop.sourceRect = CGRect(x: top.view.bounds.midX, y: top.view.bounds.midY, width: 0, height: 0)
                pop.permittedArrowDirections = []
            }
            top.present(vc, animated: true)
        }
    }
}
