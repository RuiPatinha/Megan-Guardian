import { clearMain } from "../components/helpers.js";
import { createChildAvatar } from "../components/childAvatar.js";
import { createScheduleDialog } from "../components/scheduleDialog.js";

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

function addDays(date, amount) {
    const result = new Date(date);
    result.setDate(result.getDate() + amount);
    return result;
}

function dayIndex(date) {
    return (date.getDay() + 6) % 7;
}

function startOfWeek(date) {
    const monday = addDays(date, -dayIndex(date));
    monday.setHours(0, 0, 0, 0);
    return monday;
}

function sameDay(first, second) {
    return first.toDateString() === second.toDateString();
}

function formatDate(date, options) {
    return new Intl.DateTimeFormat("en-GB", options).format(date);
}

function createActivityCard(activity, onDetails, tone) {
    const { child, from, to, time } = activity;

    const card = button(
        "",
        "calendar-activity",
        () => onDetails(activity)
    );

    card.dataset.tone = String(tone);

    card.setAttribute(
        "aria-label",
        time + " " + child.name + ": " +
        from.name + " to " + to.name + ". View details"
    );

    const identity = element("span", "calendar-child");

    identity.append(
        createChildAvatar(child, "overview-avatar"),
        element("strong", "", child.name)
    );

    const journey = element("span", "calendar-journey");

    journey.append(
        element("span", "calendar-origin", from.name),
        element("span", "calendar-direction", "→"),
        element("span", "", to.name)
    );

    const arrow = element("span", "calendar-detail-arrow", "›");
    arrow.setAttribute("aria-hidden", "true");

    card.append(
        element("strong", "calendar-time", time),
        identity,
        journey,
        arrow
    );

    return card;
}

export default function render(
    routes = [],
    children = [],
    zones = [],
    handlers = {}
) {
    const main = clearMain();

    const page = element("div", "calendar-page");
    page.dataset.view = "week";

    let week = startOfWeek(new Date());
    let selectedDay = dayIndex(new Date());
    let selectedChild = null;

    const heading = element("div", "location-heading");

    const back = button("←", "location-back", () => handlers.onBack?.());
    back.setAttribute("aria-label", "Back");

    const identity = element("div");

    identity.append(
        element("h1", "", "Calendar"),
        element("p", "muted", "Plan your family's weekly routine.")
    );

    heading.append(back, identity);

    const toolbar = element("div", "calendar-toolbar");
    const scheduleEditor = createScheduleDialog({
        children,
        zones,
        handlers,
        onSaved(saved) {
            if (!page.isConnected) return;

            const index = routes.findIndex(
                route => route.id === saved.id
            );

            if (index === -1) {
                routes.push(saved);
            } else {
                routes[index] = saved;
            }

            updateCalendar();
        }
    });

    const addSchedule = button(
        "+ Add schedule",
        "btn safe-zones-add calendar-add",
        () => scheduleEditor.open(null, {
            childId: selectedChild,
            day: WEEKDAYS[selectedDay]
        })
    );

    addSchedule.disabled = !children.length || zones.length < 2;

    if (addSchedule.disabled) {
        addSchedule.title =
            "Add a child and at least two safe zones first.";
    }

    toolbar.append(heading, addSchedule);

    const filters = element("div", "calendar-filters");

    const filterButtons = [];

    function addFilter(label, child = null) {
        const control = button("", "btn calendar-filter", () => {
            selectedChild = child?.id ?? null;

            updateFilters();
            updateCalendar();
        });

        if (child) {
            control.append(
                createChildAvatar(child, "overview-avatar")
            );
        }

        control.append(element("span", "", label));

        filters.append(control);

        filterButtons.push({
            control,
            id: child?.id ?? null
        });
    }

    addFilter("All children");

    for (const child of children) {
        addFilter(child.name, child);
    }

    function updateFilters() {
        for (const { control, id } of filterButtons) {
            control.setAttribute(
                "aria-pressed",
                String(id === selectedChild)
            );
        }
    }

    const panel = element("section", "panel calendar-panel");

    const controls = element("div", "calendar-controls");
    const navigation = element("div", "calendar-navigation");

    const period = element("strong", "calendar-period");

    period.setAttribute("aria-live", "polite");

    const previous = button("‹", "btn calendar-nav-button", () => {
        week = addDays(week, -7);
        updateCalendar();
    });

    previous.setAttribute("aria-label", "Previous week");

    const next = button("›", "btn calendar-nav-button", () => {
        week = addDays(week, 7);
        updateCalendar();
    });

    next.setAttribute("aria-label", "Next week");

    const today = button("Today", "btn", () => {
        const now = new Date();

        week = startOfWeek(now);
        selectedDay = dayIndex(now);

        updateCalendar();
    });

    navigation.append(previous, period, next, today);

    const switcher = element("div", "calendar-switcher");

    const weekButton = button("Week", "btn", () => setView("week"));
    const agendaButton = button("Agenda", "btn", () => setView("agenda"));

    switcher.append(weekButton, agendaButton);

    controls.append(navigation, switcher);

    const dayStrip = element("div", "calendar-day-strip");

    const weekGrid = element("div", "calendar-week-grid");
    const agenda = element("section", "calendar-agenda");

    const detailDialog = element(
        "dialog",
        "panel safe-zone-dialog calendar-detail-dialog"
    );

    const detailTitle = element("h2", "", "Schedule details");
    detailTitle.id = "calendar-detail-title";

    detailDialog.setAttribute(
        "aria-labelledby",
        detailTitle.id
    );

    const detailContent = element("div", "calendar-detail-content");

    const closeDetails = button(
        "Close",
        "btn",
        () => detailDialog.close()
    );

    let selectedActivity = null;

    const editSchedule = button(
        "Edit schedule",
        "btn safe-zones-add",
        () => {
            if (!selectedActivity) return;

            detailDialog.close();
            const defaults = selectedActivity.quick
                ? {
                    quickDay: selectedActivity.day,
                    quickTime: selectedActivity.time
                }
                : {};

            scheduleEditor.open(selectedActivity.route, defaults);
        }
    );

    const detailActions = element(
        "div", "safe-zone-dialog-actions"
    );

    detailActions.append(closeDetails, editSchedule);

    const deleteDialog = element(
        "dialog", "panel safe-zone-dialog calendar-detail-dialog"
    );

    const deleteTitle = element("h2", "", "Delete schedule?");
    deleteTitle.id = "calendar-delete-title";

    deleteDialog.setAttribute(
        "aria-labelledby", deleteTitle.id
    );

    const deleteMessage = element("p", "muted");
    deleteMessage.setAttribute("aria-live", "polite");

    const scopeLabel = element(
        "label", "schedule-field", "What do you want to delete?"
    );

    const deleteScope = element("select");

    const weekdayOption = element("option");
    weekdayOption.value = "weekday";

    const fullOption = element(
        "option", "", "Full weekly schedule"
    );

    fullOption.value = "full";

    deleteScope.append(weekdayOption, fullOption);
    scopeLabel.append(deleteScope);

    const deleteFeedback = element("p", "safe-zone-feedback");
    deleteFeedback.setAttribute("role", "alert");
    deleteFeedback.hidden = true;

    let deleting = false;
    let activityToDelete = null;

    const dayNames = [
        "Monday", "Tuesday", "Wednesday", "Thursday",
        "Friday", "Saturday", "Sunday"
    ];

    function remainingSchedule(activity) {
        return activity.route.schedule.map(entry => ({
            time: entry.time,
            days: entry.time === activity.time
                ? entry.days.filter(day => day !== activity.day)
                : [...entry.days]
        })).filter(entry => entry.days.length);
    }

    function cancelDeletion() {
        if (deleting) return;

        deleteDialog.close();

        if (activityToDelete) {
            showDetails(
                activityToDelete,
                activityToDelete.quick
            );
        }
    }

    const cancelDelete = button(
        "Cancel", "btn", cancelDeletion
    );

    const confirmDelete = button(
        "Remove departure",
        "btn btn-danger",
        async () => {
            if (deleting || !activityToDelete) return;

            deleting = true;

            const activity = activityToDelete;
            const route = activity.route;

            cancelDelete.disabled = true;
            confirmDelete.disabled = true;
            deleteScope.disabled = true;

            confirmDelete.textContent = "Deleting...";
            deleteFeedback.hidden = true;

            try {
                const remaining = remainingSchedule(activity);

                const removeEntireRoute =
                    deleteScope.value === "full" ||
                    remaining.length === 0;

                if (removeEntireRoute) {
                    await handlers.onRemoveRoute(route.id);

                    const index = routes.findIndex(
                        item => item.id === route.id
                    );

                    if (index !== -1) {
                        routes.splice(index, 1);
                    }
                } else {
                    const updated = await handlers.onUpdateRoute(
                        route.id,
                        {
                            childId: route.childId,
                            fromZoneId: route.fromZoneId,
                            toZoneId: route.toZoneId,
                            expectedMinutes: route.expectedMinutes,
                            lateAfter: route.lateAfter,
                            schedule: remaining
                        }
                    );

                    const index = routes.findIndex(
                        item => item.id === route.id
                    );

                    if (index !== -1) {
                        routes[index] = updated;
                    }
                }

                if (!page.isConnected) return;

                deleteDialog.close();
                updateCalendar();
                addSchedule.focus();

            } catch (error) {
                deleteFeedback.textContent =
                    error.message || "Could not delete departure.";

                deleteFeedback.hidden = false;
            } finally {
                deleting = false;
                cancelDelete.disabled = false;
                confirmDelete.disabled = false;
                deleteScope.disabled = false;

                updateDeleteMessage();
            }
        }
    );

    function updateDeleteMessage() {
        if (!activityToDelete) return;

        const activity = activityToDelete;

        const dayName = dayNames[
            WEEKDAYS.indexOf(activity.day)
        ];

        const journey =
            activity.child.name + ": " +
            activity.from.name + " → " +
            activity.to.name;

        if (deleteScope.value === "full") {
            deleteMessage.textContent =
                "Delete all recurring departures for " +
                journey + "? This cannot be undone.";

            confirmDelete.textContent = "Delete schedule";
        } else {
            const lastDeparture =
                remainingSchedule(activity).length === 0;

            deleteMessage.textContent =
                "Remove the " + activity.time +
                " departure every " + dayName +
                " for " + journey + "? " +
                (lastDeparture
                    ? "This is the last departure. The full schedule will be deleted."
                    : "All other departures will remain unchanged.");

            confirmDelete.textContent = "Remove departure";
        }
    }

    deleteScope.addEventListener(
        "change", updateDeleteMessage
    );

    const deleteActions = element(
        "div", "safe-zone-dialog-actions"
    );

    deleteActions.append(cancelDelete, confirmDelete);

    deleteDialog.append(
        deleteTitle,
        scopeLabel,
        deleteMessage,
        deleteFeedback,
        deleteActions
    );

    deleteDialog.addEventListener("cancel", event => {
        event.preventDefault();
        cancelDeletion();
    });

    const deleteSchedule = button(
        "Delete schedule",
        "btn btn-danger",
        () => {
            if (!selectedActivity || deleting) return;

            activityToDelete = selectedActivity;

            const dayName = dayNames[
                WEEKDAYS.indexOf(activityToDelete.day)
            ];

            weekdayOption.textContent =
                "Every " + dayName + " at " +
                activityToDelete.time;

            deleteScope.value = "weekday";
            deleteFeedback.hidden = true;

            updateDeleteMessage();

            detailDialog.close();
            deleteDialog.showModal();

            cancelDelete.focus();
        }
    );

    detailDialog.append(
        detailTitle,
        detailContent,
        detailActions,
        deleteSchedule
    );

    function showDetails(activity, quick = false) {
        selectedActivity = { ...activity, quick };

        editSchedule.textContent = quick
            ? "Edit departure"
            : "Edit schedule";

        const { route, child, from, to, time } = activity;

        const identity = element("div", "calendar-detail-child");

        identity.append(
            createChildAvatar(child, "overview-avatar"),
            element("strong", "", child.name)
        );

        detailContent.replaceChildren(
            identity,
            element("strong", "", from.name + " → " + to.name),
            element("p", "muted", "Departure: " + time),
            element(
                "p",
                "",
                "Expected duration: " + route.expectedMinutes + " min"
            ),
            element(
                "p",
                "",
                "Late tolerance: " + route.lateAfter + " min"
            ),
            element("strong", "", "Recurring schedule")
        );

        for (const entry of route.schedule) {
            detailContent.append(
                element(
                    "p",
                    "muted",
                    entry.days.join(", ") + " · " + entry.time
                )
            );
        }

        detailDialog.showModal();
    }

    function activityCard(activity, quick = false) {
        const index = children.findIndex(
            child => child.id === activity.child.id
        );

        return createActivityCard(
            activity,
            item => showDetails(item, quick),
            Math.max(0, index) % 4
        );
    }

    function setView(view) {
        page.dataset.view = view;

        weekButton.setAttribute(
            "aria-pressed", String(view === "week")
        );

        agendaButton.setAttribute(
            "aria-pressed", String(view === "agenda")
        );
    }

    function activitiesFor(day) {
        const activities = [];

        for (const route of routes) {
            if (
                selectedChild !== null &&
                route.childId !== selectedChild
            ) continue;

            const child = children.find(
                item => item.id === route.childId
            );

            const from = zones.find(
                item => item.id === route.fromZoneId
            );

            const to = zones.find(
                item => item.id === route.toZoneId
            );

            if (!child || !from || !to) continue;

            for (const entry of route.schedule ?? []) {
                if (!entry.days.includes(day)) continue;

                activities.push({
                    route,
                    child,
                    from,
                    to,
                    day,
                    time: entry.time
                });
            }
        }

        return activities.sort(
            (first, second) => first.time.localeCompare(second.time)
        );
    }

    function updateCalendar() {
        const now = new Date();

        period.textContent =
            formatDate(week, { day: "numeric", month: "short" }) +
            " – " +
            formatDate(addDays(week, 6), {
                day: "numeric",
                month: "short",
                year: "numeric"
            });

        dayStrip.replaceChildren();
        weekGrid.replaceChildren();
        agenda.replaceChildren();

        for (let index = 0; index < 7; index++) {
            const date = addDays(week, index);
            const activities = activitiesFor(WEEKDAYS[index]);

            const day = button("", "calendar-day", () => {
                selectedDay = index;
                updateCalendar();
            });

            day.setAttribute(
                "aria-pressed",
                String(index === selectedDay)
            );

            day.setAttribute(
                "aria-label",
                formatDate(date, {
                    weekday: "long",
                    day: "numeric",
                    month: "long"
                })
            );

            if (sameDay(date, now)) {
                day.classList.add("is-today");
                day.setAttribute("aria-current", "date");
            }

            day.append(
                element(
                    "span",
                    "calendar-day-name",
                    formatDate(date, { weekday: "short" })
                ),
                element("strong", "", String(date.getDate())),
                element(
                    "span",
                    "calendar-day-count",
                    String(activities.length)
                )
            );

            dayStrip.append(day);

            const column = element("div", "calendar-column");

            if (sameDay(date, now)) {
                column.classList.add("is-today");
            }

            for (const activity of activities) {
                column.append(activityCard(activity));
            }

            if (!activities.length) {
                column.append(
                    element("p", "muted calendar-empty", "—")
                );
            }

            weekGrid.append(column);
        }

        const date = addDays(week, selectedDay);

        const dailyActivities = activitiesFor(
            WEEKDAYS[selectedDay]
        );

        const agendaHeading = element("div", "calendar-agenda-heading");

        agendaHeading.append(
            element("h2", "", formatDate(date, {
                weekday: "long",
                day: "numeric",
                month: "long"
            })),
            element(
                "span",
                "muted",
                dailyActivities.length + " scheduled"
            )
        );

        agenda.append(agendaHeading);

        for (const activity of dailyActivities) {
            agenda.append(activityCard(activity, true));
        }

        if (!dailyActivities.length) {
            agenda.append(
                element(
                    "p",
                    "muted calendar-empty",
                    "No scheduled trips for this day."
                )
            );
        }
    }

    panel.append(controls, dayStrip, weekGrid, agenda);

    page.append(
        toolbar,
        filters,
        panel,
        detailDialog,
        scheduleEditor.dialog,
        deleteDialog
    );
    main.append(page);

    updateFilters();
    setView("week");
    updateCalendar();
}
