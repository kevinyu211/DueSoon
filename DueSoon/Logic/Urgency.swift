import Foundation
import SwiftUI

/// The urgency buckets shown on the home screen, in display order.
enum UrgencySection: String, CaseIterable, Identifiable {
    case overdue = "Overdue"
    case today = "Today"
    case tomorrow = "Tomorrow"
    case thisWeek = "This Week"
    case later = "Later"

    var id: String { rawValue }

    var title: String { rawValue }

    var systemImage: String {
        switch self {
        case .overdue: return "exclamationmark.triangle.fill"
        case .today: return "sun.max.fill"
        case .tomorrow: return "sunrise.fill"
        case .thisWeek: return "calendar"
        case .later: return "calendar.badge.clock"
        }
    }

    var tint: Color {
        switch self {
        case .overdue: return .red
        case .today: return .orange
        case .tomorrow: return .blue
        case .thisWeek: return .purple
        case .later: return .secondary
        }
    }

    /// Classifies a due date into its urgency bucket relative to `now`.
    static func section(
        for dueDate: Date,
        now: Date = .now,
        calendar: Calendar = .current
    ) -> UrgencySection {
        if dueDate < now {
            return .overdue
        }
        if calendar.isDateInToday(dueDate) {
            return .today
        }
        if calendar.isDateInTomorrow(dueDate) {
            return .tomorrow
        }

        // "This week" = within the remaining days of the current week.
        let startOfToday = calendar.startOfDay(for: now)
        if let weekEnd = calendar.date(byAdding: .day, value: 7, to: startOfToday),
           dueDate < weekEnd {
            return .thisWeek
        }
        return .later
    }
}

/// Groups active (non-completed) assignments into ordered urgency sections,
/// sorted by due date within each section. Empty sections are omitted.
struct GroupedAssignments {
    let section: UrgencySection
    let assignments: [Assignment]
}

enum AssignmentGrouping {
    static func group(
        _ assignments: [Assignment],
        now: Date = .now,
        calendar: Calendar = .current
    ) -> [GroupedAssignments] {
        let active = assignments.filter { !$0.isCompleted }

        var buckets: [UrgencySection: [Assignment]] = [:]
        for assignment in active {
            let section = UrgencySection.section(
                for: assignment.dueDate, now: now, calendar: calendar
            )
            buckets[section, default: []].append(assignment)
        }

        return UrgencySection.allCases.compactMap { section in
            guard let items = buckets[section], !items.isEmpty else { return nil }
            let sorted = items.sorted { $0.dueDate < $1.dueDate }
            return GroupedAssignments(section: section, assignments: sorted)
        }
    }
}
