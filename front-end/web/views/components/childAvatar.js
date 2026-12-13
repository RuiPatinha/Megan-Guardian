export const avatarOptions = [
    {
        id: "initial",
        label: "Initial",
        art: ""
    },
    {
        id: "footballer",
        label: "Footballer",
        art: `
            <path fill="#4388CE" d="M5 48 V38 Q24 24 43 38 V48Z"/>
            <path fill="#E8EDF5" d="M14 35 L24 43 L34 35 L29 48 H19Z"/>
            <circle cx="24" cy="21" r="15" fill="#D9A47C"/>
            <path fill="#45332D" d="M9 22 Q3 1 24 3 Q44 3 39 22 L33 13 L14 16Z"/>
            <circle cx="18" cy="22" r="2" fill="#263244"/>
            <circle cx="30" cy="22" r="2" fill="#263244"/>
            <path d="M20 29 Q24 33 28 29" fill="none" stroke="#8A5141" stroke-width="2"/>
            <circle cx="38" cy="38" r="9" fill="#F5F5F5"/>
            <path fill="#263244" d="M38 33 L43 37 L41 42 H35 L33 37Z"/>
        `
    },
    {
        id: "astronaut",
        label: "Astronaut",
        art: `
            <rect x="10" y="33" width="28" height="15" rx="6" fill="#E1E9F5"/>
            <circle cx="24" cy="22" r="21" fill="#DCE6F5"/>
            <rect x="8" y="9" width="32" height="25" rx="12" fill="#406397"/>
            <circle cx="24" cy="22" r="11" fill="#EBC2A0"/>
            <path fill="#826044" d="M13 21 Q10 7 24 10 Q37 10 35 21 L29 16 L17 17Z"/>
            <circle cx="19" cy="22" r="2" fill="#263244"/>
            <circle cx="29" cy="22" r="2" fill="#263244"/>
            <path d="M20 28 Q24 31 28 28" fill="none" stroke="#925D4B" stroke-width="2"/>
            <rect x="18" y="38" width="12" height="7" rx="2" fill="#84A9FF"/>
        `
    },
    {
        id: "robot",
        label: "Robot",
        art: `
            <path stroke="#84A9FF" stroke-width="3" d="M24 5 V12"/>
            <circle cx="24" cy="5" r="3" fill="#A5E8FF"/>
            <rect x="3" y="12" width="42" height="31" rx="10" fill="#84A9FF"/>
            <rect x="8" y="17" width="32" height="19" rx="6" fill="#263244"/>
            <circle cx="17" cy="26" r="4" fill="#A5E8FF"/>
            <circle cx="31" cy="26" r="4" fill="#A5E8FF"/>
            <path d="M20 39 H28" stroke="#263244" stroke-width="2"/>
        `
    },
    {
        id: "ballerina",
        label: "Ballerina",
        art: `
            <circle cx="24" cy="6" r="7" fill="#594039"/>
            <path fill="#E9A5C5" d="M14 33 H34 L46 48 H2Z"/>
            <circle cx="24" cy="21" r="16" fill="#594039"/>
            <ellipse cx="24" cy="23" rx="12" ry="14" fill="#EBC1A2"/>
            <path fill="#594039" d="M10 19 Q24 0 38 19 L25 13Z"/>
            <circle cx="19" cy="24" r="2" fill="#263244"/>
            <circle cx="29" cy="24" r="2" fill="#263244"/>
            <path d="M20 30 Q24 33 28 30" fill="none" stroke="#B56B77" stroke-width="2"/>
            <path fill="#F2BBD6" d="M16 35 L24 43 L32 35 L30 48 H18Z"/>
        `
    },
    {
        id: "princess",
        label: "Princess",
        art: `
            <path fill="#B995E8" d="M6 48 Q8 30 24 30 Q40 30 42 48Z"/>
            <rect x="7" y="11" width="34" height="31" rx="14" fill="#B78043"/>
            <ellipse cx="24" cy="24" rx="13" ry="15" fill="#F1C6A7"/>
            <path fill="#B78043" d="M10 21 Q8 6 24 8 Q40 7 38 21 L25 13Z"/>
            <path fill="#F3CE69" d="M10 14 L7 3 L18 9 L24 0 L30 9 L41 3 L38 14Z"/>
            <circle cx="24" cy="8" r="3" fill="#9A77D5"/>
            <circle cx="19" cy="24" r="2" fill="#263244"/>
            <circle cx="29" cy="24" r="2" fill="#263244"/>
            <path d="M20 31 Q24 34 28 31" fill="none" stroke="#B56B77" stroke-width="2"/>
        `
    },
    {
        id: "artist",
        label: "Artist",
        art: `
            <path fill="#70BDB1" d="M5 48 Q7 30 24 30 Q41 30 43 48Z"/>
            <rect x="7" y="9" width="34" height="33" rx="15" fill="#46332F"/>
            <ellipse cx="24" cy="23" rx="13" ry="15" fill="#C98F6F"/>
            <path fill="#46332F" d="M10 21 Q7 6 24 9 L36 18 L28 14Z"/>
            <ellipse cx="24" cy="7" rx="19" ry="7" fill="#B76A91"/>
            <circle cx="19" cy="23" r="2" fill="#263244"/>
            <circle cx="29" cy="23" r="2" fill="#263244"/>
            <path d="M20 30 Q24 33 28 30" fill="none" stroke="#824B43" stroke-width="2"/>
            <ellipse cx="38" cy="39" rx="9" ry="8" fill="#E8CCA2"/>
            <circle cx="35" cy="35" r="2" fill="#E36D80"/>
            <circle cx="41" cy="37" r="2" fill="#6994E8"/>
            <circle cx="38" cy="43" r="2" fill="#68B99B"/>
        `
    }
];

export function createChildAvatar(child, className = "") {
    const avatar = document.createElement("span");

    avatar.className = `avatar ${className}`.trim();
    avatar.setAttribute("aria-hidden", "true");

    const option = avatarOptions.find(
        item => item.id === child.avatarId
    );

    if (option?.art) {
        avatar.innerHTML = `
            <svg viewBox="0 0 48 48"
                 width="82%"
                 height="82%"
                 aria-hidden="true">
                ${option.art}
            </svg>
        `;
    } else {
        avatar.textContent =
            (child.name || "?").charAt(0).toUpperCase();
    }

    return avatar;
}
