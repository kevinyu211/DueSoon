import SwiftUI
import SwiftData
import UIKit

/// The home screen: active assignments grouped by urgency, with a class filter
/// and an add button. This is the "deadline alarm" view the PRD centers on.
struct HomeView: View {
    @Environment(\.modelContext) private var modelContext

    // Pull every assignment; grouping/filtering happens in-memory so urgency
    // buckets recompute live as time passes and edits land.
    @Query(sort: \Assignment.dueDate) private var assignments: [Assignment]
    @Query(sort: \SchoolClass.name) private var classes: [SchoolClass]

    @State private var showingAddTask = false
    @State private var filterClassID: UUID?
    @State private var notifications = NotificationManager.shared

    private var filteredAssignments: [Assignment] {
        guard let filterClassID else { return assignments }
        return assignments.filter { $0.schoolClass?.id == filterClassID }
    }

    private var groups: [GroupedAssignments] {
        AssignmentGrouping.group(filteredAssignments)
    }

    private var activeCount: Int {
        filteredAssignments.filter { !$0.isCompleted }.count
    }

    var body: some View {
        NavigationStack {
            Group {
                if groups.isEmpty {
                    emptyState
                } else {
                    list
                }
            }
            .navigationTitle("Due Soon")
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    classFilterMenu
                }
                ToolbarItem(placement: .topBarTrailing) {
                    Button {
                        showingAddTask = true
                    } label: {
                        Image(systemName: "plus")
                    }
                    .accessibilityLabel("Add assignment")
                }
            }
            .sheet(isPresented: $showingAddTask) {
                AddEditTaskView()
            }
            .task {
                await notifications.refreshAuthorizationStatus()
            }
        }
    }

    // MARK: - List

    private var list: some View {
        List {
            if notifications.permissionDenied {
                NotificationWarningBanner()
            }

            ForEach(groups, id: \.section.id) { group in
                Section {
                    ForEach(group.assignments) { assignment in
                        NavigationLink {
                            AddEditTaskView(assignment: assignment)
                        } label: {
                            TaskCardView(assignment: assignment) {
                                toggleCompletion(assignment)
                            }
                        }
                    }
                    .onDelete { offsets in
                        delete(offsets, in: group.assignments)
                    }
                } header: {
                    Label(group.section.title, systemImage: group.section.systemImage)
                        .foregroundStyle(group.section.tint)
                        .font(.subheadline.weight(.semibold))
                }
            }
        }
        .listStyle(.insetGrouped)
    }

    private var emptyState: some View {
        ContentUnavailableView {
            Label("Nothing due", systemImage: "checkmark.circle")
        } description: {
            Text(filterClassID == nil
                 ? "Add your first assignment to start tracking deadlines."
                 : "No assignments for this class.")
        } actions: {
            Button("Add Assignment") { showingAddTask = true }
                .buttonStyle(.borderedProminent)
        }
    }

    // MARK: - Class filter

    private var classFilterMenu: some View {
        Menu {
            Button {
                filterClassID = nil
            } label: {
                if filterClassID == nil {
                    Label("All Classes", systemImage: "checkmark")
                } else {
                    Text("All Classes")
                }
            }
            if !classes.isEmpty {
                Divider()
                ForEach(classes) { schoolClass in
                    Button {
                        filterClassID = schoolClass.id
                    } label: {
                        if filterClassID == schoolClass.id {
                            Label(schoolClass.name, systemImage: "checkmark")
                        } else {
                            Text(schoolClass.name)
                        }
                    }
                }
            }
        } label: {
            Image(systemName: filterClassID == nil
                  ? "line.3.horizontal.decrease.circle"
                  : "line.3.horizontal.decrease.circle.fill")
        }
        .accessibilityLabel("Filter by class")
    }

    // MARK: - Actions

    private func toggleCompletion(_ assignment: Assignment) {
        withAnimation {
            assignment.isCompleted.toggle()
            assignment.completedAt = assignment.isCompleted ? .now : nil
            assignment.updatedAt = .now
        }
        // Cancel the reminder on completion; reschedule on undo.
        notifications.sync(assignment)
    }

    private func delete(_ offsets: IndexSet, in items: [Assignment]) {
        for index in offsets {
            let assignment = items[index]
            notifications.cancel(for: assignment)
            modelContext.delete(assignment)
        }
    }
}

/// Inline warning shown when the user has denied notification permission.
struct NotificationWarningBanner: View {
    var body: some View {
        HStack(alignment: .top, spacing: 12) {
            Image(systemName: "bell.slash.fill")
                .foregroundStyle(.orange)
            VStack(alignment: .leading, spacing: 2) {
                Text("Reminders are off")
                    .font(.subheadline.weight(.semibold))
                Text("Turn on notifications in Settings to get deadline reminders.")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
            Spacer()
            if let url = URL(string: UIApplication.openSettingsURLString) {
                Link("Settings", destination: url)
                    .font(.caption.weight(.semibold))
            }
        }
        .padding(.vertical, 4)
    }
}

#Preview {
    HomeView()
        .modelContainer(PreviewData.container)
}
