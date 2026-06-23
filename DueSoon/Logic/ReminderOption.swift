import Foundation

/// When a reminder notification should fire relative to an assignment's due date.
enum ReminderOption: String, CaseIterable, Identifiable {
    case none
    case atDueTime
    case oneHourBefore
    case morningOf
    case oneDayBefore
    case custom

    var id: String { rawValue }

    var label: String {
        switch self {
        case .none: return "No reminder"
        case .atDueTime: return "At due time"
        case .oneHourBefore: return "1 hour before"
        case .morningOf: return "Morning of due date"
        case .oneDayBefore: return "1 day before"
        case .custom: return "Custom time"
        }
    }

    /// The hour (24h) used for the "morning of" reminder.
    static let morningHour = 9

    /// Computes the concrete fire date for this option.
    /// - Returns: the fire `Date`, or `nil` if there is no reminder or the
    ///   computed time has already passed.
    func fireDate(
        forDueDate dueDate: Date,
        customDate: Date?,
        calendar: Calendar = .current,
        now: Date = .now
    ) -> Date? {
        let candidate: Date?
        switch self {
        case .none:
            candidate = nil
        case .atDueTime:
            candidate = dueDate
        case .oneHourBefore:
            candidate = calendar.date(byAdding: .hour, value: -1, to: dueDate)
        case .morningOf:
            candidate = calendar.date(
                bySettingHour: ReminderOption.morningHour,
                minute: 0,
                second: 0,
                of: dueDate
            )
        case .oneDayBefore:
            candidate = calendar.date(byAdding: .day, value: -1, to: dueDate)
        case .custom:
            candidate = customDate
        }

        guard let fire = candidate, fire > now else { return nil }
        return fire
    }
}
