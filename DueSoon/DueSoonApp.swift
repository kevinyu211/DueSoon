import SwiftUI
import SwiftData

@main
struct DueSoonApp: App {
    /// Shared SwiftData stack for the whole app.
    let modelContainer: ModelContainer

    init() {
        do {
            modelContainer = try ModelContainer(for: Assignment.self, SchoolClass.self)
        } catch {
            fatalError("Failed to create the SwiftData container: \(error)")
        }
    }

    var body: some Scene {
        WindowGroup {
            RootView()
                .task {
                    await NotificationManager.shared.requestAuthorizationIfNeeded()
                }
        }
        .modelContainer(modelContainer)
    }
}
