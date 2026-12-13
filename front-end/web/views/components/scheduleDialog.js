const WEEKDAYS = [
    "MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"
];

function element(tag, className = "", text = "") {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
}

function button(text, className, action) {
    const node = element("button", className, text);
    node.type = "button";
    node.addEventListener("click", action);
    return node;
}

function labelled(label, control) {
    const wrapper = element("label", "schedule-field", label);
    wrapper.append(control);
    return wrapper;
}

function createSelect(items, placeholder) {
    const select = element("select");
    select.required = true;

    const empty = element("option", "", placeholder);
    empty.value = "";
    empty.disabled = true;

    select.append(empty);

    for (const item of items) {
        const option = element("option", "", item.name);
        option.value = String(item.id);
        select.append(option);
    }

    select.value = "";

    return select;
}

function numberInput() {
    const input = element("input");
    input.type = "number";
    input.min = "0";
    input.step = "any";
    input.required = true;
    return input;
}

export function changeWeeklyDeparture(schedule, day, oldTime, newTime) {
    if (oldTime === newTime) {
        return structuredClone(schedule);
    }

    const updated = schedule.map(entry => ({
        time: entry.time,
        days: entry.time === oldTime
            ? entry.days.filter(item => item !== day)
            : [...entry.days]
    })).filter(entry => entry.days.length);

    updated.push({
        days: [day],
        time: newTime
    });

    return updated;
}

export function createScheduleDialog({
    children,
    zones,
    handlers,
    onSaved
}) {
    const dialog = element(
        "dialog",
        "panel safe-zone-dialog schedule-dialog"
    );

    const title = element("h2", "", "Add schedule");
    title.id = "schedule-editor-title";
    title.tabIndex = -1;
    title.setAttribute("autofocus", "");

    dialog.setAttribute("aria-labelledby", title.id);

    const description = element(
        "p",
        "muted",
        "Plan a recurring journey between safe zones."
    );

    const form = element("form", "schedule-form");
    const fields = element("fieldset", "schedule-fields");

    const child = createSelect(children, "Select a child");
    const from = createSelect(zones, "Departure zone");
    const to = createSelect(zones, "Destination zone");

    const duration = numberInput();
    const tolerance = numberInput();

    const journeyFields = element("div", "schedule-field-grid");

    journeyFields.append(
        labelled("From", from),
        labelled("To", to)
    );

    const timingFields = element("div", "schedule-field-grid");

    timingFields.append(
        labelled("Expected duration (min)", duration),
        labelled("Late tolerance (min)", tolerance)
    );

    const schedules = element("div", "schedule-entries");
    const scheduleRows = [];

    function updateRemoveButtons() {
        for (const row of scheduleRows) {
            row.remove.disabled = scheduleRows.length === 1;
            row.remove.hidden = scheduleRows.length === 1;
        }
    }

    function addEntry(entry = {
        days: [],
        time: "08:00"
    }) {
        const box = element("fieldset", "schedule-entry");

        box.setAttribute("aria-label", "Departure schedule");

        const [initialHour, initialMinute] = entry.time.split(":");

        function timeInput(value, pattern) {
            const input = element("input");

            input.type = "text";
            input.inputMode = "numeric";
            input.maxLength = 2;
            input.required = true;
            input.pattern = pattern;
            input.value = value;

            input.addEventListener("blur", () => {
                if (input.value && input.validity.valid) {
                    input.value = input.value.padStart(2, "0");
                }
            });

            return input;
        }

        const hour = timeInput(
            initialHour, "[01]?[0-9]|2[0-3]"
        );

        const minute = timeInput(
            initialMinute, "[0-5]?[0-9]"
        );

        hour.title = "Enter an hour from 00 to 23";
        minute.title = "Enter minutes from 00 to 59";

        const days = element("div", "schedule-days");
        const dayInputs = [];

        for (const day of WEEKDAYS) {
            const label = element("label", "schedule-day-option");

            const input = element("input");
            input.type = "checkbox";
            input.value = day;
            input.checked = entry.days.includes(day);

            label.append(
                input,
                element("span", "", day.slice(0, 1) +
                    day.slice(1).toLowerCase())
            );

            days.append(label);
            dayInputs.push(input);
        }

        const remove = button(
            "×",
            "btn btn-danger schedule-remove-time",
            () => {
                if (scheduleRows.length <= 1) return;

                const index = scheduleRows.findIndex(
                    row => row.box === box
                );

                if (index === -1) return;

                scheduleRows.splice(index, 1);
                box.remove();
                updateRemoveButtons();
            }
        );

        remove.setAttribute(
            "aria-label", "Remove departure time"
        );

        remove.title = "Remove departure time";

        const timeRow = element("div", "schedule-time-row");
        const separator = element("span", "schedule-time-separator", ":");

        separator.setAttribute("aria-hidden", "true");

        timeRow.append(
            labelled("Hour", hour),
            separator,
            labelled("Minutes", minute),
            remove
        );

        box.append(timeRow, days);

        scheduleRows.push({
            box,
            hour,
            minute,
            dayInputs,
            remove
        });

        schedules.append(box);
        updateRemoveButtons();
    }

    const addTime = button(
        "+ Add another time",
        "btn",
        () => addEntry()
    );

    const feedback = element("p", "safe-zone-feedback");
    feedback.setAttribute("role", "alert");
    feedback.hidden = true;

    const cancel = button(
        "Cancel",
        "btn",
        () => {
            if (!busy) dialog.close();
        }
    );

    const save = element(
        "button",
        "btn safe-zones-add",
        "Save schedule"
    );

    save.type = "submit";

    const actions = element(
        "div",
        "safe-zone-dialog-actions"
    );

    actions.append(cancel, save);

    const journeyDetails = element(
        "fieldset", "schedule-journey-details"
    );

    journeyDetails.append(
        labelled("Child", child),
        journeyFields,
        timingFields
    );

    const journeyDisclosure = element(
        "details", "schedule-journey-disclosure"
    );

    const journeySummary = element(
        "summary", "schedule-journey-summary"
    );

    const summaryIdentity = element("strong");
    const summaryTiming = element("span", "muted");

    journeySummary.append(summaryIdentity, summaryTiming);

    journeyDisclosure.append(
        journeySummary,
        journeyDetails
    );

    function updateJourneySummary() {
        const childName =
            child.selectedOptions[0]?.textContent ?? "";

        const fromName =
            from.selectedOptions[0]?.textContent ?? "";

        const toName =
            to.selectedOptions[0]?.textContent ?? "";

        summaryIdentity.textContent =
            childName + " · " + fromName + " → " + toName;

        summaryTiming.textContent =
            duration.value + " min expected · " +
            tolerance.value + " min tolerance";
    }

    journeyDetails.addEventListener(
        "input", updateJourneySummary
    );

    journeyDetails.addEventListener(
        "change", updateJourneySummary
    );

    journeyDetails.addEventListener("invalid", () => {
        journeyDisclosure.open = true;
    }, true);

    const scheduleHeading = element(
        "strong", "", "Weekly schedule · 24h"
    );

    const quickSummary = element(
        "strong", "schedule-quick-summary"
    );

    const quickHint = element("p", "muted schedule-quick-hint");

    const fullEdit = button(
        "Edit full weekly schedule →",
        "btn schedule-full-edit",
        () => {
            if (busy) return;

            const route = editingRoute;

            dialog.close();
            open(route);
        }
    );

    fields.append(
        journeyDisclosure,
        quickSummary,
        scheduleHeading,
        schedules,
        addTime,
        quickHint,
        fullEdit
    );

    const scrollArea = element("div", "schedule-scroll-area");
    scrollArea.append(fields);

    form.append(scrollArea, feedback, actions);

    dialog.append(title, description, form);

    let editingRoute = null;
    let quickEdit = null;
    let busy = false;

    function showError(message) {
        feedback.textContent = message;
        feedback.hidden = !message;
    }

    function open(route = null, defaults = {}) {
        if (dialog.open || busy) return;

        editingRoute = route;

        quickEdit = route && defaults.quickDay && defaults.quickTime
            ? {
                day: defaults.quickDay,
                time: defaults.quickTime
            }
            : null;

        const isQuick = Boolean(quickEdit);

        dialog.classList.toggle("quick-edit", isQuick);

        journeyDisclosure.hidden = isQuick;
        journeyDetails.disabled = isQuick;

        const isWeeklyEdit = Boolean(route && !isQuick);

        journeySummary.hidden = !isWeeklyEdit;

        journeyDisclosure.classList.toggle(
            "is-editing", isWeeklyEdit
        );

        journeyDisclosure.open =
            !isWeeklyEdit ||
            !window.matchMedia("(max-width: 600px)").matches;

        scheduleHeading.hidden = isQuick;
        addTime.hidden = isQuick;

        quickSummary.hidden = !isQuick;
        quickHint.hidden = !isQuick;
        fullEdit.hidden = !isQuick;

        form.reset();
        showError("");

        fields.disabled = false;
        save.disabled = false;
        cancel.disabled = false;

        const dayNames = [
            "Monday", "Tuesday", "Wednesday", "Thursday",
            "Friday", "Saturday", "Sunday"
        ];

        if (quickEdit) {
            const dayName = dayNames[
                WEEKDAYS.indexOf(quickEdit.day)
            ];

            const person = children.find(
                item => item.id === route.childId
            );

            const origin = zones.find(
                item => item.id === route.fromZoneId
            );

            const destination = zones.find(
                item => item.id === route.toZoneId
            );

            title.textContent = "Edit " + dayName + " departure";

            description.textContent = "Change the departure time.";

            quickSummary.textContent =
                (person?.name ?? "Child") + " · " +
                (origin?.name ?? "Unknown") + " → " +
                (destination?.name ?? "Unknown");

            quickHint.textContent =
                "Applies to every " + dayName + ".";
        } else {
            title.textContent = route
                ? "Edit weekly schedule"
                : "Add schedule";

            description.textContent =
                "Plan a recurring journey between safe zones.";
        }

        save.textContent = route
            ? "Save changes"
            : "Save schedule";

        child.value = String(
            route?.childId ?? defaults.childId ?? ""
        );

        from.value = String(route?.fromZoneId ?? "");
        to.value = String(route?.toZoneId ?? "");

        duration.value = String(route?.expectedMinutes ?? 15);
        tolerance.value = String(route?.lateAfter ?? 5);

        updateJourneySummary();

        schedules.replaceChildren();
        scheduleRows.length = 0;

        const entries = quickEdit
            ? [{
                days: [quickEdit.day],
                time: quickEdit.time
            }]
            : route?.schedule ?? [{
                days: defaults.day ? [defaults.day] : [],
                time: "08:00"
            }];

        for (const entry of entries) {
            addEntry(entry);
        }

        if (!scheduleRows.length) addEntry();

        dialog.showModal();

        title.focus({ preventScroll: true });

        dialog.scrollTop = 0;
        scrollArea.scrollTop = 0;
    }

    dialog.addEventListener("cancel", event => {
        if (busy) event.preventDefault();
    });

    form.addEventListener("submit", async event => {
        event.preventDefault();

        if (busy) return;

        const data = {
            childId: Number(child.value),
            fromZoneId: Number(from.value),
            toZoneId: Number(to.value),
            expectedMinutes: Number(duration.value),
            lateAfter: Number(tolerance.value),
            schedule: scheduleRows.map(row => ({
                days: row.dayInputs
                    .filter(input => input.checked)
                    .map(input => input.value),
                time:
                    row.hour.value.padStart(2, "0") + ":" +
                    row.minute.value.padStart(2, "0")
            }))
        };

        if (quickEdit) {
            data.schedule = changeWeeklyDeparture(
                editingRoute.schedule,
                quickEdit.day,
                quickEdit.time,
                data.schedule[0].time
            );
        }

        if (data.fromZoneId === data.toZoneId) {
            showError(
                "Departure and destination must be different."
            );
            return;
        }

        if (data.expectedMinutes <= 0) {
            showError(
                "Expected duration must be greater than zero."
            );
            return;
        }

        if (data.schedule.some(entry => !entry.days.length)) {
            showError(
                "Select at least one weekday for each time."
            );
            return;
        }

        const slots = new Set();

        for (const entry of data.schedule) {
            for (const day of entry.days) {
                const slot = day + " " + entry.time;

                if (slots.has(slot)) {
                    showError("Duplicate departure time: " + slot);
                    return;
                }

                slots.add(slot);
            }
        }

        busy = true;
        fields.disabled = true;
        cancel.disabled = true;
        save.disabled = true;
        save.textContent = "Saving...";

        showError("");

        try {
            const saved = editingRoute
                ? await handlers.onUpdateRoute(
                    editingRoute.id, data
                )
                : await handlers.onAddRoute(data);

            if (!dialog.isConnected) return;

            dialog.close();
            onSaved(saved);

        } catch (error) {
            showError(
                error.message || "Could not save schedule."
            );
        } finally {
            busy = false;
            fields.disabled = false;
            cancel.disabled = false;
            save.disabled = false;

            save.textContent = editingRoute
                ? "Save changes"
                : "Save schedule";

            updateRemoveButtons();
        }
    });

    return { dialog, open };
}
