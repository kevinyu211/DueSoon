import Foundation
import SwiftData

/// A single deadline item — homework, an exam, a project, etc.
@Model
final class Assignment {
    @Attribute(.unique) var id: UUID
    var title: String

    /// The class this assignment belongs to. Optional so an assignment can exist
    /// without a class and survive its class being deleted.
    var schoolClass: SchoolClass?

    /// Full due moment (date + time combined). The PRD lists due date and due
    /// time separately; storing one `Date` keeps urgency math and notifications
    /// simple, and the editor still exposes date and time as separate pickers.
    var dueDate: Date

    /// How the user wants to be reminded, stored as the option's raw value.
    var reminderOptionRaw: String
    /// Concrete fire date for a `.custom` reminder; ignored for other options.
    var customReminderDate: Date?

    var notes: String

    var isCompleted: Bool
    var createdAt: Date
    var updatedAt: Date
    var completedAt: Date?

    init(
        id: UUID = UUID(),
        title: String,
        schoolClass: SchoolClass? = nil,
        dueDate: Date,
        reminderOption: ReminderOption = .morningOf,
        customReminderDate: Date? = nil,
        notes: String = "",
        isCompleted: Bool = false,
        createdAt: Date = .now
    ) {
        self.id = id
        self.title = title
        self.schoolClass = schoolClass
        self.dueDate = dueDate
        self.reminderOptionRaw = reminderOption.rawValue
        self.customReminderDate = customReminderDate
        self.notes = notes
        self.isCompleted = isCompleted
        self.createdAt = createdAt
        self.updatedAt = createdAt
        self.completedAt = isCompleted ? createdAt : nil
    }

    var reminderOption: ReminderOption {
        get { ReminderOption(rawValue: reminderOptionRaw) ?? .none }
        set { reminderOptionRaw = newValue.rawValue }
    }

    /// The moment a reminder notification should fire, if any.
    /// Returns `nil` when there's no reminder or the computed time is in the past.
    var reminderFireDate: Date? {
        reminderOption.fireDate(forDueDate: dueDate, customDate: customReminderDate)
    }

    /// Stable identifier used when scheduling/cancelling the local notification.
    var notificationIdentifier: String { "assignment-\(id.uuidString)" }
}
