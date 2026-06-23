import Foundation
import Observation
import UserNotifications

/// Wraps `UNUserNotificationCenter` for scheduling and cancelling the local
/// reminders that back every assignment. MVP is local-only — no server.
@MainActor
@Observable
final class NotificationManager {
    static let shared = NotificationManager()

    /// The current system authorization status, refreshed on launch and after
    /// any permission request. The UI uses this to warn when notifications are
    /// disabled (see PRD §12: "If notification permission is denied, show
    /// warning in app").
    var authorizationStatus: UNAuthorizationStatus = .notDetermined

    private let center = UNUserNotificationCenter.current()

    private init() {}

    /// Asks for permission if it hasn't been determined yet, then refreshes
    /// `authorizationStatus`. Safe to call repeatedly.
    func requestAuthorizationIfNeeded() async {
        await refreshAuthorizationStatus()
        guard authorizationStatus == .notDetermined else { return }
        do {
            _ = try await center.requestAuthorization(options: [.alert, .sound, .badge])
        } catch {
            // Treat a failed request like a denial for UI purposes.
        }
        await refreshAuthorizationStatus()
    }

    func refreshAuthorizationStatus() async {
        let settings = await center.notificationSettings()
        authorizationStatus = settings.authorizationStatus
    }

    var permissionDenied: Bool {
        authorizationStatus == .denied
    }

    /// Reschedules the reminder for an assignment: cancels any existing
    /// notification, then schedules a fresh one if the assignment is active and
    /// has a future reminder time. Call this on create, edit, complete, and undo.
    func sync(_ assignment: Assignment) {
        cancel(for: assignment)

        guard !assignment.isCompleted,
              let fireDate = assignment.reminderFireDate,
              fireDate > .now else {
            return
        }

        let content = UNMutableNotificationContent()
        content.title = assignment.title
        content.body = Self.body(for: assignment)
        content.sound = .default
        if let className = assignment.schoolClass?.name {
            content.subtitle = className
        }

        let components = Calendar.current.dateComponents(
            [.year, .month, .day, .hour, .minute], from: fireDate
        )
        let trigger = UNCalendarNotificationTrigger(dateMatching: components, repeats: false)
        let request = UNNotificationRequest(
            identifier: assignment.notificationIdentifier,
            content: content,
            trigger: trigger
        )
        center.add(request)
    }

    /// Cancels a scheduled (and any already-delivered) notification for an
    /// assignment. Call this on completion and deletion.
    func cancel(for assignment: Assignment) {
        let id = assignment.notificationIdentifier
        center.removePendingNotificationRequests(withIdentifiers: [id])
        center.removeDeliveredNotifications(withIdentifiers: [id])
    }

    /// Builds a friendly notification body, e.g.
    /// "Stats Homework 3 is due tonight at 11:59 PM."
    private static func body(for assignment: Assignment) -> String {
        let calendar = Calendar.current
        let timeString = assignment.dueDate.formatted(date: .omitted, time: .shortened)

        if calendar.isDateInToday(assignment.dueDate) {
            let hour = calendar.component(.hour, from: assignment.dueDate)
            let when = hour >= 17 ? "tonight" : "today"
            return "\(assignment.title) is due \(when) at \(timeString)."
        }
        if calendar.isDateInTomorrow(assignment.dueDate) {
            return "\(assignment.title) is due tomorrow at \(timeString)."
        }
        let dateString = assignment.dueDate.formatted(date: .abbreviated, time: .shortened)
        return "\(assignment.title) is due \(dateString)."
    }
}
