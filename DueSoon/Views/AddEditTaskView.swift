import SwiftUI
import SwiftData

/// Create or edit an assignment. Passing an existing `assignment` switches the
/// form into edit mode (adds a Delete action and saves in place).
struct AddEditTaskView: View {
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss

    @Query(sort: \SchoolClass.name) private var classes: [SchoolClass]

    /// The assignment being edited, or `nil` when creating a new one.
    private let editing: Assignment?

    // Form state
    @State private var title: String
    @State private var selectedClassID: UUID?
    @State private var dueDate: Date
    @State private var dueTime: Date
    @State private var reminderOption: ReminderOption
    @State private var customReminderDate: Date
    @State private var notes: String

    @State private var showingDeleteConfirm = false

    init(assignment: Assignment? = nil) {
        self.editing = assignment

        let due = assignment?.dueDate ?? Self.defaultDueDate()
        _title = State(initialValue: assignment?.title ?? "")
        _selectedClassID = State(initialValue: assignment?.schoolClass?.id)
        _dueDate = State(initialValue: due)
        _dueTime = State(initialValue: due)
        _reminderOption = State(initialValue: assignment?.reminderOption ?? .morningOf)
        _customReminderDate = State(
            initialValue: assignment?.customReminderDate
                ?? Calendar.current.date(byAdding: .hour, value: -1, to: due)
                ?? due
        )
        _notes = State(initialValue: assignment?.notes ?? "")
    }

    private var isEditing: Bool { editing != nil }

    private var canSave: Bool {
        !title.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
    }

    /// Combines the date picker's day with the time picker's hour/minute.
    private var combinedDueDate: Date {
        let calendar = Calendar.current
        let day = calendar.dateComponents([.year, .month, .day], from: dueDate)
        let time = calendar.dateComponents([.hour, .minute], from: dueTime)
        var merged = DateComponents()
        merged.year = day.year
        merged.month = day.month
        merged.day = day.day
        merged.hour = time.hour
        merged.minute = time.minute
        return calendar.date(from: merged) ?? dueDate
    }

    var body: some View {
        formBody
    }

    /// Wrap the decorated Form so create mode (presented as a sheet) gets its
    /// own NavigationStack, while edit mode reuses the pushing stack. The title
    /// and toolbar must live *inside* the stack, so they're applied to
    /// `decoratedForm` rather than to the stack itself.
    @ViewBuilder
    private var formBody: some View {
        if isEditing {
            decoratedForm
        } else {
            NavigationStack { decoratedForm }
        }
    }

    private var decoratedForm: some View {
        form
            .navigationTitle(isEditing ? "Edit Assignment" : "New Assignment")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save", action: save).disabled(!canSave)
                }
                if !isEditing {
                    ToolbarItem(placement: .cancellationAction) {
                        Button("Cancel") { dismiss() }
                    }
                }
            }
            .confirmationDialog(
                "Delete this assignment?",
                isPresented: $showingDeleteConfirm,
                titleVisibility: .visible
            ) {
                Button("Delete", role: .destructive, action: deleteAssignment)
                Button("Cancel", role: .cancel) {}
            } message: {
                Text("This also cancels its reminder. This can't be undone.")
            }
    }

    private var form: some View {
        Form {
            Section("Assignment") {
                TextField("Title", text: $title)

                Picker("Class", selection: $selectedClassID) {
                    Text("None").tag(UUID?.none)
                    ForEach(classes) { schoolClass in
                        Text(schoolClass.name).tag(UUID?.some(schoolClass.id))
                    }
                }
                if classes.isEmpty {
                    Text("Add classes in the Classes tab to organize assignments.")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
            }

            Section("Due") {
                DatePicker("Date", selection: $dueDate, displayedComponents: .date)
                DatePicker("Time", selection: $dueTime, displayedComponents: .hourAndMinute)
            }

            Section("Reminder") {
                Picker("Remind me", selection: $reminderOption) {
                    ForEach(ReminderOption.allCases) { option in
                        Text(option.label).tag(option)
                    }
                }
                if reminderOption == .custom {
                    DatePicker(
                        "Reminder time",
                        selection: $customReminderDate,
                        displayedComponents: [.date, .hourAndMinute]
                    )
                }
                if let preview = reminderPreview {
                    Text(preview)
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
            }

            Section("Notes") {
                TextField("Optional notes", text: $notes, axis: .vertical)
                    .lineLimit(3...6)
            }

            if isEditing {
                Section {
                    Button("Delete Assignment", role: .destructive) {
                        showingDeleteConfirm = true
                    }
                    .frame(maxWidth: .infinity)
                }
            }
        }
    }

    /// Human-readable preview of when the reminder will fire.
    private var reminderPreview: String? {
        let custom = reminderOption == .custom ? customReminderDate : nil
        guard let fire = reminderOption.fireDate(
            forDueDate: combinedDueDate, customDate: custom
        ) else {
            return reminderOption == .none ? nil : "That reminder time has already passed."
        }
        return "Reminder: \(fire.formatted(date: .abbreviated, time: .shortened))"
    }

    // MARK: - Actions

    private func save() {
        let trimmedTitle = title.trimmingCharacters(in: .whitespacesAndNewlines)
        let schoolClass = classes.first { $0.id == selectedClassID }
        let custom = reminderOption == .custom ? customReminderDate : nil

        let assignment: Assignment
        if let editing {
            assignment = editing
            assignment.title = trimmedTitle
            assignment.schoolClass = schoolClass
            assignment.dueDate = combinedDueDate
            assignment.reminderOption = reminderOption
            assignment.customReminderDate = custom
            assignment.notes = notes
            assignment.updatedAt = .now
        } else {
            assignment = Assignment(
                title: trimmedTitle,
                schoolClass: schoolClass,
                dueDate: combinedDueDate,
                reminderOption: reminderOption,
                customReminderDate: custom,
                notes: notes
            )
            modelContext.insert(assignment)
        }

        // Reschedule the local notification to match the saved state. Editing
        // cancels the old reminder and schedules the new one (PRD User Story 7).
        NotificationManager.shared.sync(assignment)
        dismiss()
    }

    private func deleteAssignment() {
        guard let editing else { return }
        NotificationManager.shared.cancel(for: editing)
        modelContext.delete(editing)
        dismiss()
    }

    /// Defaults a new assignment to 11:59 PM today — the most common deadline.
    private static func defaultDueDate() -> Date {
        let calendar = Calendar.current
        return calendar.date(
            bySettingHour: 23, minute: 59, second: 0, of: .now
        ) ?? .now
    }
}

#Preview("New") {
    AddEditTaskView()
        .modelContainer(PreviewData.container)
}
