import Foundation
import SwiftData
import SwiftUI

/// A school subject (e.g. "Statistics") that assignments are grouped under.
/// Named `SchoolClass` because `Class` collides with the Objective-C runtime type.
@Model
final class SchoolClass {
    @Attribute(.unique) var id: UUID
    var name: String
    /// Stored as a hex string so SwiftData can persist it; surfaced as a `Color`.
    var colorHex: String
    var createdAt: Date
    var updatedAt: Date

    /// Assignments belonging to this class. Deleting a class nullifies the link
    /// on its assignments rather than deleting them.
    @Relationship(deleteRule: .nullify, inverse: \Assignment.schoolClass)
    var assignments: [Assignment]

    init(
        id: UUID = UUID(),
        name: String,
        colorHex: String = ClassColor.palette.first!.hex,
        createdAt: Date = .now
    ) {
        self.id = id
        self.name = name
        self.colorHex = colorHex
        self.createdAt = createdAt
        self.updatedAt = createdAt
        self.assignments = []
    }

    var color: Color {
        Color(hex: colorHex) ?? .blue
    }
}

/// A small curated palette so the class list stays easy to scan.
enum ClassColor {
    struct Swatch: Identifiable {
        let name: String
        let hex: String
        var id: String { hex }
        var color: Color { Color(hex: hex) ?? .blue }
    }

    static let palette: [Swatch] = [
        Swatch(name: "Blue", hex: "#3B82F6"),
        Swatch(name: "Purple", hex: "#8B5CF6"),
        Swatch(name: "Pink", hex: "#EC4899"),
        Swatch(name: "Red", hex: "#EF4444"),
        Swatch(name: "Orange", hex: "#F97316"),
        Swatch(name: "Amber", hex: "#F59E0B"),
        Swatch(name: "Green", hex: "#22C55E"),
        Swatch(name: "Teal", hex: "#14B8A6"),
        Swatch(name: "Indigo", hex: "#6366F1"),
        Swatch(name: "Slate", hex: "#64748B")
    ]
}

extension Color {
    /// Parses `#RRGGBB` / `RRGGBB` (and `#RRGGBBAA`) hex strings.
    init?(hex: String) {
        var cleaned = hex.trimmingCharacters(in: .whitespacesAndNewlines)
        cleaned = cleaned.replacingOccurrences(of: "#", with: "")

        guard let value = UInt64(cleaned, radix: 16) else { return nil }

        let r, g, b, a: Double
        switch cleaned.count {
        case 6:
            r = Double((value & 0xFF0000) >> 16) / 255
            g = Double((value & 0x00FF00) >> 8) / 255
            b = Double(value & 0x0000FF) / 255
            a = 1
        case 8:
            r = Double((value & 0xFF000000) >> 24) / 255
            g = Double((value & 0x00FF0000) >> 16) / 255
            b = Double((value & 0x0000FF00) >> 8) / 255
            a = Double(value & 0x000000FF) / 255
        default:
            return nil
        }

        self.init(.sRGB, red: r, green: g, blue: b, opacity: a)
    }
}
