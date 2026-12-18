import { HOUR } from "./tickets.js";
const requests = [
  [
    "Unable to connect to the office VPN",
    "Network",
    "Emma Wilson",
    "The VPN disconnects immediately after I sign in. I have restarted the client and checked my internet connection. This is preventing access to the shared project folders.",
  ],
  [
    "New starter needs access to the design workspace",
    "Access & accounts",
    "Oliver Brooks",
    "Please set up workspace access for our new design team member. Their first day is Monday, and they need the shared drive and design tools.",
  ],
  [
    "Laptop running slowly after the latest update",
    "Hardware",
    "Sofia Martinez",
    "My laptop takes several minutes to open everyday applications after the latest update. Task Manager shows high memory use even with only a few apps open.",
  ],
  [
    "Email attachments are not downloading",
    "Software",
    "Noah Williams",
    "Attachments remain on the loading spinner in the desktop mail app. Webmail works. I have tried signing out and restarting the application.",
  ],
  [
    "Reset multi-factor authentication for a new phone",
    "Access & accounts",
    "Ava Thompson",
    "I replaced my phone and can no longer approve sign-in requests. Please help me enroll the new device after verifying my identity.",
  ],
  [
    "Meeting room display shows no signal",
    "Hardware",
    "Liam Foster",
    "The display in the Cedar meeting room does not detect connected laptops. We tested two cables and a second laptop with the same result.",
  ],
  [
    "Shared printer is offline on the second floor",
    "Hardware",
    "Isabella Reed",
    "The second-floor printer appears offline for several people. The device is powered on and displays a network address.",
  ],
  [
    "Request access to the finance shared folder",
    "Access & accounts",
    "Ethan Carter",
    "I have moved to the finance operations team and need the standard shared-folder permissions. My manager can confirm the request.",
  ],
  [
    "Video calls drop when switching Wi-Fi networks",
    "Network",
    "Mia Harper",
    "Calls drop when I move between the meeting rooms and my desk. The issue occurs on both the company call app and browser-based meetings.",
  ],
  [
    "Install an approved screen reader",
    "Software",
    "Lucas Bennett",
    "Please install the approved screen reader on my workstation and confirm that it works with our internal tools.",
  ],
  [
    "Docking station does not recognize two monitors",
    "Hardware",
    "Charlotte Hayes",
    "Only one external monitor works through the docking station. Both monitors work when connected directly to the laptop.",
  ],
  [
    "Calendar invitations show the wrong time zone",
    "Software",
    "Amelia Scott",
    "Invitations created from the desktop app are appearing an hour earlier for recipients. My operating-system time zone appears correct.",
  ],
  [
    "Guest Wi-Fi access needed for a workshop",
    "Network",
    "James Turner",
    "We are hosting a workshop on Thursday. Please confirm the guest Wi-Fi process and whether visitors need individual access codes.",
  ],
  [
    "Password reset link has expired",
    "Access & accounts",
    "Harper Lewis",
    "The password reset link expired before I could use it. Please send me through the standard account recovery process again.",
  ],
  [
    "Browser crashes when opening the reporting tool",
    "Software",
    "Henry Clark",
    "The reporting tab closes when I open the monthly dashboard. I tested a private window and cleared the browser cache.",
  ],
  [
    "Replacement keyboard for the reception desk",
    "Hardware",
    "Evelyn Wright",
    "Several keys on the reception keyboard no longer register consistently. Please arrange a replacement and confirm availability.",
  ],
  [
    "File synchronization stuck on pending",
    "Software",
    "Benjamin Hall",
    "The sync client has shown pending changes since yesterday. New files are not appearing for colleagues. There is enough free disk space.",
  ],
  [
    "Network connection unavailable at desk B14",
    "Network",
    "Abigail Young",
    "The wired connection at desk B14 has no connectivity. Wi-Fi works and the laptop connects successfully from another desk.",
  ],
  [
    "Remove access for a departing contractor",
    "Access & accounts",
    "Daniel Moore",
    "Please follow the offboarding checklist for the contractor leaving at the end of the week. The approved end date is recorded with the team lead.",
  ],
  [
    "Help configuring an accessible workstation",
    "Other",
    "Emily Adams",
    "I would like help setting up larger text, keyboard navigation, and the approved accessibility tools on my new workstation.",
  ],
  [
    "Headset microphone is not detected",
    "Hardware",
    "William Nelson",
    "The headset plays audio but the microphone does not appear in input settings. I have checked the mute switch and tried another USB port.",
  ],
  [
    "Spreadsheet application will not launch",
    "Software",
    "Elizabeth Baker",
    "The spreadsheet application opens a splash screen and then closes. Other office applications launch normally.",
  ],
  [
    "Request a shared mailbox for the events team",
    "Access & accounts",
    "Alexander Ross",
    "Our events team needs a shared mailbox. Please advise on the approval process and permissions for the three team members.",
  ],
  [
    "Intermittent connection to the shared drive",
    "Network",
    "Chloe Kelly",
    "The shared drive becomes unavailable several times a day. Reconnecting restores access temporarily, but open files sometimes lose their connection.",
  ],
  [
    "Mobile email enrollment assistance",
    "Access & accounts",
    "Michael Ward",
    "I need help enrolling my company phone and adding the work email profile using the approved device-management process.",
  ],
  [
    "External display text looks blurry",
    "Hardware",
    "Grace Cooper",
    "Text on my external display is blurry while the laptop screen looks normal. I have checked the cable and display resolution.",
  ],
  [
    "Recover a recently deleted project document",
    "Other",
    "Samuel Bell",
    "A project document was deleted from the shared workspace this morning. I know the original folder and approximate filename.",
  ],
  [
    "Application license needs to be reassigned",
    "Software",
    "Victoria Price",
    "Please transfer an approved application license from the old workstation to the replacement laptop after confirming the previous activation is removed.",
  ],
  [
    "Wi-Fi authentication prompt repeats",
    "Network",
    "David Hughes",
    "The secure Wi-Fi network repeatedly asks me to authenticate. Forgetting the network and restarting has not fixed it.",
  ],
  [
    "Update display name in the company directory",
    "Access & accounts",
    "Lily Morgan",
    "My directory display name needs to match the recently updated HR record. Please follow the standard verification process.",
  ],
  [
    "Assistance setting up a remote workstation",
    "Other",
    "Joseph Gray",
    "I need a checklist for connecting the dock, monitors, headset, and secure network access at my remote workstation.",
  ],
  [
    "Meeting recording cannot be opened",
    "Software",
    "Zoe Mitchell",
    "A meeting recording opens a permissions page instead of playing. The meeting organizer can access it normally.",
  ],
  [
    "Office network is unusually slow this morning",
    "Network",
    "Andrew James",
    "Several people in our area are seeing slow access to internal resources. External websites load normally.",
  ],
  [
    "Laptop battery drains during sleep",
    "Hardware",
    "Nora Ellis",
    "The laptop loses most of its charge overnight while asleep. Please help identify whether a background device or power setting is responsible.",
  ],
  [
    "Request temporary access for project review",
    "Access & accounts",
    "Ryan Parker",
    "I need temporary read-only access to the project review workspace. The project owner has approved access through the end of the review.",
  ],
  [
    "Document template formatting is inconsistent",
    "Other",
    "Ella Roberts",
    "The shared document template displays different spacing on two workstations. Please help check installed fonts and application settings.",
  ],
];
export function createDemoWorkspace(now = Date.now()) {
  const statuses = [
    "open",
    "open",
    "in_progress",
    "waiting",
    "resolved",
    "resolved",
  ];
  const priorities = [
    "high",
    "medium",
    "critical",
    "low",
    "medium",
    "high",
    "low",
    "medium",
  ];
  const assignees = ["tony", null, "maya", "alex", "sam", "tony", "maya", null];
  const tickets = requests.map(
    ([title, category, requesterName, description], index) => {
      const createdAt = now - (((index * 37) % 420) + 2) * HOUR;
      const status = statuses[index % statuses.length];
      const assigneeId = assignees[index % assignees.length];
      const resolvedAt =
        status === "resolved"
          ? Math.min(now - 90 * 60_000, createdAt + (4 + (index % 36)) * HOUR)
          : null;
      const actionTime =
        resolvedAt ?? Math.min(now - 20 * 60_000, createdAt + HOUR);
      const noteTime = Math.min(now - 10 * 60_000, createdAt + 2 * HOUR);
      const notes =
        index % 3 === 0
          ? [
              {
                id: `note-${index}`,
                authorId: assigneeId ?? "tony",
                body:
                  index % 2 === 0
                    ? "Initial checks are complete. Confirmed the issue with the requester and recorded the troubleshooting steps. Following up with the relevant team."
                    : "Contacted the requester for additional details. Waiting for a convenient time to test the next troubleshooting step.",
                createdAt: noteTime,
              },
            ]
          : [];
      const history = [
        {
          id: `created-${index}`,
          actorId: null,
          action: "created this ticket",
          createdAt,
        },
        ...(status !== "open"
          ? [
              {
                id: `status-${index}`,
                actorId: assigneeId,
                action: `changed status from Open to ${status === "in_progress" ? "In progress" : status === "waiting" ? "Waiting" : "Resolved"}`,
                createdAt: actionTime,
              },
            ]
          : []),
        ...notes.map((note) => ({
          id: `note-event-${index}`,
          actorId: note.authorId,
          action: "added an internal note",
          createdAt: note.createdAt,
        })),
      ];
      return {
        id: `demo-ticket-${index + 1}`,
        number: 1001 + index,
        title,
        category,
        requesterName,
        requesterEmail: `${requesterName.toLowerCase().replaceAll(" ", ".")}@example.com`,
        description,
        status,
        priority: priorities[index % priorities.length],
        assigneeId,
        createdAt,
        updatedAt: Math.max(actionTime, notes.length ? noteTime : createdAt),
        resolvedAt,
        notes,
        history,
      };
    },
  );
  return {
    schemaVersion: 1,
    name: "Northstar IT",
    currentAgentId: "tony",
    theme: "light",
    nextNumber: 1037,
    tickets,
  };
}
export const DEMO_DESCRIPTION =
  "A fictional service desk workspace. Changes stay in this browser; no messages are sent to requesters.";
