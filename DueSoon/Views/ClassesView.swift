import SwiftUI
import SwiftData

/// Manage the list of classes: add, edit (name + color), and delete.
struct ClassesView: View {
    @Environment(\.modelContext) private var modelContext
    @Query(sort: \SchoolClass.name) private var classes: [SchoolClass]

    @State private var editingClass: SchoolClass?
    @State private var showingAdd = false

    var body: some View {
        NavigationStack {
            Group {
                if classes.isEmpty {
                    ContentUnavailableView {
                        Label("No classes yet", systemImage: "books.vertical")
                    } description: {
                        Text("Add your subjects to color-code and organize assignments.")
                    } actions: {
                        Button("Add Class") { showingAdd = true }
                            .buttonStyle(.borderedProminent)
                    }
                } else {
                    List {
                        ForEach(classes) { schoolClass in
                            Button {
                                editingClass = schoolClass
                            } label: {
                                HStack(spacing: 12) {
                                    Circle()
                                        .fill(schoolClass.color)
                                        .frame(width: 16, height: 16)
                                    Text(schoolClass.name)
                                        .foregroundStyle(.primary)
                                    Spacer()
                                    Text("\(schoolClass.assignments.count)")
                                        .font(.caption)
                                        .foregroundStyle(.secondary)
                                }
                            }
                        }
                        .onDelete(perform: delete)
                    }
                }
            }
            .navigationTitle("Classes")
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button {
                        showingAdd = true
                    } label: {
                        Image(systemName: "plus")
                    }
                    .accessibilityLabel("Add class")
                }
            }
            .sheet(isPresented: $showingAdd) {
                ClassEditorView()
            }
            .sheet(item: $editingClass) { schoolClass in
                ClassEditorView(schoolClass: schoolClass)
            }
        }
    }

    private func delete(_ offsets: IndexSet) {
        // Assignments keep existing; their class link nullifies (see the
        // relationship delete rule on SchoolClass).
        for index in offsets {
            modelContext.delete(classes[index])
        }
    }
}

/// Add or edit a single class. Editing reuses the passed model in place.
struct ClassEditorView: View {
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss

    private let editing: SchoolClass?

    @State private var name: String
    @State private var colorHex: String
    @State private var showingDeleteConfirm = false

    init(schoolClass: SchoolClass? = nil) {
        self.editing = schoolClass
        _name = State(initialValue: schoolClass?.name ?? "")
        _colorHex = State(initialValue: schoolClass?.colorHex ?? ClassColor.palette.first!.hex)
    }

    private var isEditing: Bool { editing != nil }

    private var canSave: Bool {
        !name.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
    }

    var body: some View {
        NavigationStack {
            Form {
                Section("Name") {
                    TextField("Class name", text: $name)
                }

                Section("Color") {
                    LazyVGrid(columns: Array(repeating: GridItem(.flexible()), count: 5), spacing: 16) {
                        ForEach(ClassColor.palette) { swatch in
                            Circle()
                                .fill(swatch.color)
                                .frame(width: 36, height: 36)
                                .overlay {
                                    if swatch.hex == colorHex {
                                        Image(systemName: "checkmark")
                                            .font(.headline)
                                            .foregroundStyle(.white)
                                    }
                                }
                                .onTapGesture { colorHex = swatch.hex }
                                .accessibilityLabel(swatch.name)
                        }
                    }
                    .padding(.vertical, 4)
                }

                if isEditing {
                    Section {
                        Button("Delete Class", role: .destructive) {
                            showingDeleteConfirm = true
                        }
                        .frame(maxWidth: .infinity)
                    }
                }
            }
            .navigationTitle(isEditing ? "Edit Class" : "New Class")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save", action: save).disabled(!canSave)
                }
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { dismiss() }
                }
            }
            .confirmationDialog(
                "Delete this class?",
                isPresented: $showingDeleteConfirm,
                titleVisibility: .visible
            ) {
                Button("Delete", role: .destructive, action: deleteClass)
                Button("Cancel", role: .cancel) {}
            } message: {
                Text("Assignments in this class are kept but lose their class label.")
            }
        }
    }

    private func save() {
        let trimmed = name.trimmingCharacters(in: .whitespacesAndNewlines)
        if let editing {
            editing.name = trimmed
            editing.colorHex = colorHex
            editing.updatedAt = .now
        } else {
            modelContext.insert(SchoolClass(name: trimmed, colorHex: colorHex))
        }
        dismiss()
    }

    private func deleteClass() {
        guard let editing else { return }
        modelContext.delete(editing)
        dismiss()
    }
}

#Preview {
    ClassesView()
        .modelContainer(PreviewData.container)
}
