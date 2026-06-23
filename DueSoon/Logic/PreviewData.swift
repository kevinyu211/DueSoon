import Foundation
import SwiftData

/// In-memory SwiftData container seeded with sample data for SwiftUI previews.
enum PreviewData {
    static let container: ModelContainer = {
        let config = ModelConfiguration(isStoredInMemoryOnly: true)
        let container = try! ModelContainer(
            for: Assignment.self, SchoolClass.self, configurations: config
        )
        let context = container.mainContext
        let calendar = Calendar.current

        let stats = SchoolClass(name: "Statistics", colorHex: "#3B82F6")
        let english = SchoolClass(name: "English", colorHex: "#EC4899")
        let bio = SchoolClass(name: "Biology", colorHex: "#22C55E")
        [stats, english, bio].forEach(context.insert)

        func due(days: Int, hour: Int = 23, minute: Int = 59) -> Date {
            let base = calendar.date(byAdding: .day, value: days, to: .now) ?? .now
            return calendar.date(bySettingHour: hour, minute: minute, second: 0, of: base) ?? base
        }

        let samples = [
            Assignment(title: "Stats Homework 3", schoolClass: stats, dueDate: due(days: -1)),
            Assignment(title: "Read Chapter 4", schoolClass: english, dueDate: due(days: 0, hour: 20)),
            Assignment(title: "Lab report", schoolClass: bio, dueDate: due(days: 1)),
            Assignment(title: "Essay outline", schoolClass: english, dueDate: due(days: 3)),
            Assignment(title: "Midterm review", schoolClass: stats, dueDate: due(days: 9)),
        ]
        samples.forEach(context.insert)

        let done = Assignment(title: "Quiz 1", schoolClass: bio, dueDate: due(days: -3))
        done.isCompleted = true
        done.completedAt = .now
        context.insert(done)

        return container
    }()
}
