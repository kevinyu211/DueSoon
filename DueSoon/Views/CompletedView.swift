import SwiftUI
import SwiftData

/// History of finished assignments, most recently completed first. Each row
/// shows the original due date and when it was completed, and can be undone.
struct CompletedView: View {
    @Environment(\.modelContext) private var modelContext

    @Query(
        filter: #Predicate<Assignment> { $0.isCompleted },
        sort: \Assignment.completedAt,
        order: .reverse
    )
    private var completed: [Assignment]

    var body: some View {
        NavigationStack {
            Group {
                if completed.isEmpty {
                    ContentUnavailableView(
                        "No completed work yet",
                        systemImage: "checkmark.circle",
                        description: Text("Finished assignments will show up here.")
                    )
                } else {
                    List {
                        ForEach(completed) { assignment in
                            CompletedRow(assignment: assignment) {
                                undo(assignment)
                            }
                        }
                        .onDelete(perform: delete)
                    }
                }
            }
            .navigationTitle("Completed")
        }
    }

    private func undo(_ assignment: Assignment) {
        withAnimation {
            assignment.isCompleted = false
            assignment.completedAt = nil
            assignment.updatedAt = .now
        }
        // Reschedule a reminder if the deadline is still in the future.
        NotificationManager.shared.sync(assignment)
    }

    private func delete(_ offsets: IndexSet) {
        for index in offsets {
            let assignment = completed[index]
            NotificationManager.shared.cancel(for: assignment)
            modelContext.delete(assignment)
        }
    }
}

private struct CompletedRow: View {
    let assignment: Assignment
    let onUndo: () -> Void

    var body: some View {
        HStack(alignment: .top, spacing: 12) {
            VStack(alignment: .leading, spacing: 4) {
                Text(assignment.title)
                    .font(.body.weight(.medium))
                    .strikethrough()
                    .foregroundStyle(.secondary)

                if let schoolClass = assignment.schoolClass {
                    ClassChip(schoolClass: schoolClass)
                }

                Text("Due \(assignment.dueDate.formatted(date: .abbreviated, time: .shortened))")
                    .font(.caption)
                    .foregroundStyle(.secondary)

                if let completedAt = assignment.completedAt {
                    Text("Completed \(completedAt.formatted(date: .abbreviated, time: .shortened))")
                        .font(.caption)
                        .foregroundStyle(.green)
                }
            }

            Spacer()

            Button("Undo", action: onUndo)
                .font(.caption.weight(.semibold))
                .buttonStyle(.bordered)
        }
        .padding(.vertical, 4)
    }
}

#Preview {
    CompletedView()
        .modelContainer(PreviewData.container)
}
