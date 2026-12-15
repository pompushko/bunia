import SwiftUI

@main
struct BuniaApp: App {
    var body: some Scene {
        WindowGroup {
            GameView()
                .ignoresSafeArea()
                .statusBarHidden(true)
                .persistentSystemOverlays(.hidden)
                .background(Color(red: 0.114, green: 0.094, blue: 0.133))
        }
    }
}
