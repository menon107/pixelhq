"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const argon2 = __importStar(require("argon2"));
const constants_1 = require("../../shared/constants");
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Seeding PixelHQ database...\n');
    // ---- CREATE MAIN OFFICE ROOM ----
    const mapConfig = (0, constants_1.generateMainOfficeMap)();
    const room = await prisma.room.upsert({
        where: { slug: 'main-office' },
        update: {},
        create: {
            id: 'main-office',
            name: 'Main Office',
            slug: 'main-office',
            description: 'The primary virtual workspace for the entire team.',
            maxUsers: 100,
            isPublic: true,
            theme: 'dark',
            mapConfigJson: mapConfig,
        },
    });
    console.log('✅ Created room:', room.name);
    // ---- CREATE ZONES FROM MAP CONFIG ----
    for (const zone of mapConfig.zones) {
        await prisma.zone.upsert({
            where: { id: zone.id },
            update: {},
            create: {
                id: zone.id,
                roomId: room.id,
                name: zone.name,
                icon: zone.icon,
                color: zone.color,
                type: zone.type,
                posX: zone.x,
                posY: zone.y,
                width: zone.width,
                height: zone.height,
                maxOccupants: zone.maxOccupants,
                description: zone.description,
                features: zone.features,
            },
        });
    }
    console.log('✅ Created zones:', mapConfig.zones.map((z) => z.name).join(', '));
    // ---- SEED USERS ----
    const users = [
        {
            email: 'admin@pixelhq.dev',
            name: 'Admin',
            password: 'Admin1234!',
            role: client_1.UserRole.admin,
            headline: 'Office Administrator',
            department: 'Operations',
            avatarColor: '#6366f1',
        },
        {
            email: 'alex@pixelhq.dev',
            name: 'Alex Chen',
            password: 'Password1!',
            role: client_1.UserRole.member,
            headline: 'Senior Engineer',
            department: 'Engineering',
            avatarColor: '#f59e0b',
        },
        {
            email: 'maya@pixelhq.dev',
            name: 'Maya Patel',
            password: 'Password1!',
            role: client_1.UserRole.member,
            headline: 'Product Designer',
            department: 'Design',
            avatarColor: '#10b981',
        },
        {
            email: 'jake@pixelhq.dev',
            name: 'Jake Wilson',
            password: 'Password1!',
            role: client_1.UserRole.member,
            headline: 'Product Manager',
            department: 'Product',
            avatarColor: '#a855f7',
        },
        {
            email: 'sofia@pixelhq.dev',
            name: 'Sofia Rodriguez',
            password: 'Password1!',
            role: client_1.UserRole.member,
            headline: 'Marketing Lead',
            department: 'Marketing',
            avatarColor: '#ec4899',
        },
        {
            email: 'liam@pixelhq.dev',
            name: 'Liam Nguyen',
            password: 'Password1!',
            role: client_1.UserRole.member,
            headline: 'Full-Stack Engineer',
            department: 'Engineering',
            avatarColor: '#3b82f6',
        },
        {
            email: 'emma@pixelhq.dev',
            name: 'Emma Park',
            password: 'Password1!',
            role: client_1.UserRole.member,
            headline: 'Operations Manager',
            department: 'Operations',
            avatarColor: '#ef4444',
        },
    ];
    const createdUsers = [];
    for (const userData of users) {
        const passwordHash = await argon2.hash(userData.password);
        const user = await prisma.user.upsert({
            where: { email: userData.email },
            update: {},
            create: {
                email: userData.email,
                name: userData.name,
                passwordHash,
                role: userData.role,
                isVerified: true,
                profile: {
                    create: {
                        headline: userData.headline,
                        department: userData.department,
                        bio: `${userData.headline} at PixelHQ. Passionate about building great things.`,
                        timezone: 'America/New_York',
                    },
                },
                avatar: {
                    create: {
                        color: userData.avatarColor,
                        skinTone: '#e8d5c4',
                        hairColor: '#2d1810',
                        outfit: 'casual_blue',
                    },
                },
                status: {
                    create: {
                        statusType: 'available',
                        text: 'Available',
                        emoji: '🟢',
                        color: '#10b981',
                    },
                },
            },
        });
        createdUsers.push({ id: user.id, name: user.name });
        console.log(`✅ Created user: ${user.name} (${user.email})`);
    }
    // ---- SEED ANNOUNCEMENTS ----
    const adminUser = await prisma.user.findUnique({ where: { email: 'admin@pixelhq.dev' } });
    if (adminUser) {
        await prisma.announcement.createMany({
            data: [
                {
                    authorId: adminUser.id,
                    roomId: room.id,
                    title: '🎉 Welcome to PixelHQ!',
                    content: 'Your new virtual office is live. Explore the space, set your status, and connect with your team. Use WASD or arrow keys to move around.',
                    isPinned: true,
                },
                {
                    authorId: adminUser.id,
                    roomId: room.id,
                    title: '📅 Sprint Review — Friday 2:00 PM',
                    content: 'Join us in the Meeting Room for the Q3 sprint review. All team members welcome. Come prepared with your updates!',
                    isPinned: false,
                },
                {
                    authorId: adminUser.id,
                    roomId: room.id,
                    title: '☕ Virtual Coffee Chat',
                    content: 'Informal team coffee chat every Wednesday at 10 AM. Head to the Coffee Corner and say hi!',
                    isPinned: false,
                },
            ],
            skipDuplicates: true,
        });
        console.log('✅ Created announcements');
    }
    // ---- SEED STICKY NOTES ----
    const whiteboardZone = await prisma.zone.findUnique({ where: { id: 'whiteboard' } });
    if (adminUser && whiteboardZone) {
        await prisma.stickyNote.createMany({
            data: [
                {
                    zoneId: 'whiteboard',
                    authorId: adminUser.id,
                    content: 'Redesign onboarding flow',
                    color: '#fef08a',
                    posX: 20,
                    posY: 20,
                },
                {
                    zoneId: 'whiteboard',
                    authorId: adminUser.id,
                    content: 'Fix nav bar spacing on mobile',
                    color: '#a5f3fc',
                    posX: 140,
                    posY: 20,
                },
                {
                    zoneId: 'whiteboard',
                    authorId: adminUser.id,
                    content: 'Add dark mode toggle',
                    color: '#f9a8d4',
                    posX: 20,
                    posY: 120,
                },
                {
                    zoneId: 'whiteboard',
                    authorId: adminUser.id,
                    content: 'User research → synthesize insights',
                    color: '#86efac',
                    posX: 140,
                    posY: 120,
                },
            ],
        });
        console.log('✅ Created sticky notes');
    }
    // ---- SEED SAMPLE MESSAGES ----
    if (createdUsers.length >= 2) {
        await prisma.message.createMany({
            data: [
                {
                    senderId: createdUsers[1].id,
                    roomId: room.id,
                    content: "Good morning everyone! Ready for a productive day 🚀",
                    type: 'text',
                },
                {
                    senderId: createdUsers[2].id,
                    roomId: room.id,
                    content: "Morning! Quick reminder: design review at 3pm in the Meeting Room 🎨",
                    type: 'text',
                },
                {
                    senderId: createdUsers[3].id,
                    roomId: room.id,
                    content: "On it! Also pushing the PR I've been working on — Alex can you take a look?",
                    type: 'text',
                },
                {
                    senderId: createdUsers[1].id,
                    roomId: room.id,
                    content: "Sure! Heading to my desk now. Ping me when it's ready 👀",
                    type: 'text',
                },
                {
                    senderId: createdUsers[0].id,
                    roomId: room.id,
                    content: "Team standup in 10 mins — gathering in Meeting Room!",
                    type: 'announcement',
                },
            ],
        });
        console.log('✅ Created sample messages');
    }
    console.log('\n🎉 Seed complete!');
    console.log('\n📋 Test accounts:');
    console.log('  Admin:  admin@pixelhq.dev / Admin1234!');
    console.log('  User 1: alex@pixelhq.dev / Password1!');
    console.log('  User 2: maya@pixelhq.dev / Password1!');
    console.log('  User 3: jake@pixelhq.dev / Password1!');
}
main()
    .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map