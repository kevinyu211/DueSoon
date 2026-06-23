import SwiftUI

/// Top-level tab container: the deadline-first home, completed history, and
/// class management.
struct RootView: View {
    var body: some View {
        TabView {
            HomeView()
                .tabItem {
                    Label("Due Soon", systemImage: "checklist")
                }

            CompletedView()
                .tabItem {
                    Label("Completed", systemImage: "checkmark.circle")
                }

            ClassesView()
                .tabItem {
                    Label("Classes", systemImage: "books.vertical")
                }
        }
    }
}

#Preview {
    RootView()
        .modelContainer(PreviewData.container)
}
