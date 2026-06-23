import SwiftUI

/// A single assignment row: completion checkbox, title, class, and due info.
struct TaskCardView: View {
    let assignment: Assignment
    /// Invoked when the checkbox is tapped. Kept as a closure so the parent owns
    /// the model mutation and notification sync.
    let onToggleComplete: () -> Void

    private var isOverdue: Bool {
        !assignment.isCompleted && assignment.dueDate < .now
    }

    var body: some View {
        HStack(alignment: .top, spacing: 12) {
            Button(action: onToggleComplete) {
                Image(systemName: assignment.isCompleted ? "checkmark.circle.fill" : "circle")
                    .font(.title2)
                    .foregroundStyle(assignment.isCompleted ? Color.accentColor : .secondary)
            }
            // .plain so tapping the checkbox doesn't trigger the row's
            // NavigationLink.
            .buttonStyle(.plain)
            .accessibilityLabel(assignment.isCompleted ? "Mark not done" : "Mark done")

            VStack(alignment: .leading, spacing: 4) {
                Text(assignment.title)
                    .font(.body.weight(.medium))
                    .strikethrough(assignment.isCompleted)
                    .foregroundStyle(assignment.isCompleted ? .secondary : .primary)

                HStack(spacing: 8) {
                    if let schoolClass = assignment.schoolClass {
                        ClassChip(schoolClass: schoolClass)
                    }
                    Text(dueDescription)
                        .font(.caption)
                        .foregroundStyle(isOverdue ? .red : .secondary)
                }
            }

            Spacer()
        }
        .padding(.vertical, 4)
    }

    private var dueDescription: String {
        let calendar = Calendar.current
        let time = assignment.dueDate.formatted(date: .omitted, time: .shortened)
        if calendar.isDateInToday(assignment.dueDate) {
            return "Today, \(time)"
        }
        if calendar.isDateInTomorrow(assignment.dueDate) {
            return "Tomorrow, \(time)"
        }
        return assignment.dueDate.formatted(date: .abbreviated, time: .shortened)
    }
}

/// Small colored pill showing a class name.
struct ClassChip: View {
    let schoolClass: SchoolClass

    var body: some View {
        Text(schoolClass.name)
            .font(.caption2.weight(.semibold))
            .padding(.horizontal, 8)
            .padding(.vertical, 2)
            .background(schoolClass.color.opacity(0.18), in: Capsule())
            .foregroundStyle(schoolClass.color)
    }
}
