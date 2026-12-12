import { JourneyDefinition } from '../types';

export const JOURNEYS: JourneyDefinition[] = [
  {
    id: 'work-focus',
    title: 'Work & Focus',
    subtitle: 'Connected desk, fewer steps',
    goal: 'Bring your phone, tablet, and laptop together so work flows smoothly across screens.',
    supportingSummary: 'See whether Multi Control, Quick Share, Second Screen, Storage Share, and Camera Share work with your models.',
    defaultBlueprintTitle: 'My Connected Workspace',
    imageUrl: '/src/assets/images/journey_work_focus_1797083055746.jpg',
    recommendedCategories: ['Computers', 'Tablets', 'Smartphones', 'Wearables'],
    questions: [
      {
        id: 'work_type',
        prompt: 'What kind of work fills most of your day?',
        type: 'single',
        options: [
          { value: 'knowledge', label: 'Writing, research & documents' },
          { value: 'design_dev', label: 'Design, spreadsheets or coding' },
          { value: 'management', label: 'Meetings, planning & team coordination' },
          { value: 'hybrid', label: 'A mix of desk work and travelling' },
        ],
      },
      {
        id: 'multi_screen',
        prompt: 'Would an extra screen help you spread out your work?',
        type: 'single',
        options: [
          { value: 'yes_second_screen', label: 'Yes — turn my tablet into a wireless second display' },
          { value: 'yes_side_by_side', label: 'Yes — I keep my laptop, tablet & phone side by side' },
          { value: 'single_screen', label: 'No — I mostly work on one screen' },
        ],
      },
      {
        id: 'file_transfers',
        prompt: 'How often do you move files between your phone, tablet, and computer?',
        type: 'boolean',
        options: [
          { value: 'yes', label: 'Often throughout the day' },
          { value: 'no', label: 'Only once in a while' },
        ],
      },
      {
        id: 'video_meetings',
        prompt: 'Do you take video calls where clearer camera framing or instant audio switching helps?',
        type: 'single',
        options: [
          { value: 'both', label: 'Yes — sharper camera and automatic Buds switching' },
          { value: 'audio_only', label: 'Mostly quick wireless audio switching' },
          { value: 'no', label: 'No — I rarely take video calls' },
        ],
      },
      {
        id: 'multitask_control',
        prompt: 'Would you like to type and move your cursor across your phone or tablet from your laptop?',
        type: 'boolean',
        options: [
          { value: 'yes', label: 'Yes — one keyboard and mouse across screens' },
          { value: 'no', label: 'No — I prefer using each screen separately' },
        ],
      },
    ],
    outcomeOptions: [
      'Send files between phone, tablet, and computer in seconds',
      'Use my Galaxy tablet as a wireless second display',
      'Control my phone and tablet with one keyboard and mouse',
      'Look clearer on video calls with seamless audio handoff',
      'Open phone files directly on my computer without cables',
    ],
  },
  {
    id: 'create-share',
    title: 'Create & Share',
    subtitle: 'Shoot, review & move media',
    goal: 'Move full-quality photos and video from capture to a bigger screen without waiting.',
    supportingSummary: 'Checks fast full-resolution file transfers, larger tablet or TV review displays, and camera continuity without exaggerating features.',
    imageUrl: '/src/assets/images/journey_create_share_1794866398195.jpg',
    defaultBlueprintTitle: 'My Capture & Review Setup',
    recommendedCategories: ['Smartphones', 'Tablets', 'Computers', 'Wearables'],
    questions: [
      {
        id: 'creation_medium',
        prompt: 'What do you enjoy making most often?',
        type: 'multi',
        options: [
          { value: 'photography', label: 'Photography' },
          { value: 'short_video', label: 'Short-form video' },
          { value: 'long_video', label: 'Long-form video' },
          { value: 'graphics', label: 'Illustration & graphic design' },
          { value: 'writing', label: 'Writing & visual notes' },
        ],
      },
      {
        id: 'edit_surface',
        prompt: 'Where do you like to review or edit your work?',
        type: 'single',
        options: [
          { value: 'tablet', label: 'On a Galaxy tablet with touch or S Pen' },
          { value: 'computer', label: 'On my laptop or desktop computer' },
          { value: 'both', label: 'Across both tablet and computer' },
          { value: 'phone', label: 'Straight on my smartphone' },
        ],
      },
      {
        id: 'large_files',
        prompt: 'Do you move large photos or video clips between devices regularly?',
        type: 'boolean',
        options: [
          { value: 'yes', label: 'Yes — full-resolution files without compression' },
          { value: 'no', label: 'No — mostly quick drafts or small exports' },
        ],
      },
      {
        id: 'review_display',
        prompt: 'Would a bigger screen help you check detail, colour, or framing?',
        type: 'boolean',
        options: [
          { value: 'yes', label: 'Yes — review on a tablet, monitor, or TV' },
          { value: 'no', label: 'No — my main screen is enough' },
        ],
      },
    ],
    outcomeOptions: [
      'Move full-resolution photos and clips without losing quality',
      'Review shoots on a larger tablet, monitor, or TV screen',
      'Keep laptop, tablet, and phone aligned while editing',
      'Switch earbuds smoothly while monitoring audio',
    ],
  },
  {
    id: 'health-wellness',
    title: 'Health & Wellness',
    subtitle: 'Everyday habits in one view',
    goal: 'See how a Galaxy Watch or Galaxy Ring pairs with your phone to keep movement and sleep on track.',
    supportingSummary: 'Focuses on confirmed wearable compatibility and general fitness tracking—without diagnosing health conditions or pulling personal data.',
    boundaryNotice:
      'For general wellness planning only: Galaxy wearables and Samsung Health support everyday fitness and sleep habits, not medical diagnosis. This planner never accesses your personal health data.',
    imageUrl: '/src/assets/images/journey_health_wellness_1794866399219.jpg',
    defaultBlueprintTitle: 'My Everyday Wellness Plan',
    recommendedCategories: ['Wearables', 'Smartphones', 'Home & Entertainment'],
    questions: [
      {
        id: 'wellness_focus',
        prompt: 'Which daily habits matter most to you right now?',
        type: 'multi',
        options: [
          { value: 'activity', label: 'Daily steps & movement' },
          { value: 'sleep', label: 'Sleep patterns & rest' },
          { value: 'fitness', label: 'Guided workouts & training' },
          { value: 'recovery', label: 'Balanced recovery routines' },
        ],
      },
      {
        id: 'phone_pairing',
        prompt: 'Which smartphone will you pair your wearable with?',
        type: 'single',
        options: [
          { value: 'galaxy_phone', label: 'A Samsung Galaxy smartphone' },
          { value: 'other_android', label: 'Another Android smartphone' },
          { value: 'unsure', label: 'Not decided yet / planning to buy' },
        ],
      },
      {
        id: 'home_workouts',
        prompt: 'Do you follow workout sessions on a TV or tablet at home?',
        type: 'boolean',
        options: [
          { value: 'yes', label: 'Yes — on a larger screen at home' },
          { value: 'no', label: 'No — mostly outdoors or at the gym' },
        ],
      },
    ],
    outcomeOptions: [
      'Confirm phone and wearable compatibility before you set up',
      'Keep daily activity and sleep habits in one clear routine',
      'Pair Galaxy Buds cleanly for music and workouts',
      'Cast guided workouts onto a larger TV or tablet screen',
    ],
  },
  {
    id: 'home-family',
    title: 'Home & Family',
    subtitle: 'Calm routines for shared spaces',
    goal: 'Organise TVs, Bespoke appliances, and smart lighting into simple everyday routines.',
    supportingSummary: 'Helps you check SmartThings hub needs and family sharing rules without connecting to live home hardware.',
    boundaryNotice:
      'Planning only: Use this guide to organise rooms and check SmartThings compatibility. It does not connect to or control your real home appliances.',
    defaultBlueprintTitle: 'My Connected Home Blueprint',
    imageUrl: '/src/assets/images/journey_home_family_1797083068029.jpg',
    recommendedCategories: ['Home & Entertainment', 'Smartphones', 'Tablets'],
    questions: [
      {
        id: 'household_type',
        prompt: 'Who is this home setup for?',
        type: 'single',
        options: [
          { value: 'family', label: 'A family or shared household' },
          { value: 'individual', label: 'Just me in my home or flat' },
        ],
      },
      {
        id: 'smartthings_stage',
        prompt: 'How are you approaching SmartThings right now?',
        type: 'single',
        options: [
          { value: 'using', label: 'I already have SmartThings set up for some rooms' },
          { value: 'planning', label: 'I am planning a connected home from the start' },
        ],
      },
      {
        id: 'accessory_types',
        prompt: 'What would you like to include at home?',
        type: 'multi',
        options: [
          { value: 'tv', label: 'Samsung Smart TV or Soundbar' },
          { value: 'appliances', label: 'Bespoke or SmartThings appliances' },
          { value: 'lighting', label: 'Smart lighting or Matter accessories' },
        ],
      },
    ],
    outcomeOptions: [
      'Organise TVs, appliances, and lighting cleanly by room',
      'Build helpful morning or evening routines',
      'Share simple device controls with family members',
      'Check if your setup needs a Matter or Thread hub',
    ],
  },
  {
    id: 'entertainment',
    title: 'Entertainment',
    subtitle: 'Big screens & seamless sound',
    goal: 'Enjoy films, music, and shared family moments with effortless sound switching and casting.',
    supportingSummary: 'Checks Smart View screen mirroring, TV-to-Buds audio switching, and real playback boundaries such as protected streaming apps.',
    boundaryNotice:
      'Planning only: This guide explains which casting and audio features your devices support. It does not stream media or control your TV remotely.',
    defaultBlueprintTitle: 'My Living Room & Media Setup',
    imageUrl: '/src/assets/images/journey_entertainment_1797083055539.jpg',
    recommendedCategories: ['Home & Entertainment', 'Wearables', 'Tablets', 'Smartphones'],
    questions: [
      {
        id: 'media_activities',
        prompt: 'How do you like to unwind with your screens?',
        type: 'multi',
        options: [
          { value: 'films', label: 'Watching films & series' },
          { value: 'games', label: 'Casual or cloud gaming' },
          { value: 'music', label: 'Listening to music & podcasts' },
          { value: 'family_share', label: 'Sharing photos & home videos on the TV' },
        ],
      },
      {
        id: 'late_night_audio',
        prompt: 'Do you switch between room speakers and earbuds—like for late-night viewing?',
        type: 'boolean',
        options: [
          { value: 'yes', label: 'Yes — switch seamlessly with Galaxy Buds' },
          { value: 'no', label: 'No — I mostly stick to room or TV speakers' },
        ],
      },
      {
        id: 'screen_cast',
        prompt: 'Do you cast photos, videos, or apps from your phone or tablet onto a TV?',
        type: 'boolean',
        options: [
          { value: 'yes', label: 'Yes — share to a TV or Smart Monitor' },
          { value: 'no', label: 'No — I watch directly on the TV' },
        ],
      },
    ],
    outcomeOptions: [
      'Switch Galaxy Buds between phone, tablet, and compatible TV',
      'Share photos and personal videos to the big screen with Smart View',
      'Keep TV, Soundbar, and mobile controls tidy in SmartThings',
    ],
  },
  {
    id: 'travel-everyday',
    title: 'Travel & Everyday',
    subtitle: 'Ready wherever you go',
    goal: 'Keep everyday essentials connected—from offline file sharing to finding misplaced gear.',
    supportingSummary: 'Checks portable Second Screen, seamless Buds switching, and Samsung Find / SmartThings Find support without showing live locations.',
    boundaryNotice:
      'Compatibility check only: This guide confirms which finding and travel features your gear supports. It never tracks or shows real device locations.',
    defaultBlueprintTitle: 'My Everyday Mobility Setup',
    imageUrl: '/src/assets/images/journey_travel_everyday_1797083069278.jpg',
    recommendedCategories: ['Smartphones', 'Wearables', 'Tablets', 'Computers'],
    questions: [
      {
        id: 'carry_kit',
        prompt: 'What does a typical day or trip look like for your gear?',
        type: 'single',
        options: [
          { value: 'commute', label: 'Daily commute with phone, watch, and earbuds' },
          { value: 'remote_trip', label: 'Work trips with a laptop or tablet' },
          { value: 'light_travel', label: 'Light carry with phone and audio or watch' },
        ],
      },
      {
        id: 'travel_needs',
        prompt: 'What helps you most while you are out and about?',
        type: 'multi',
        options: [
          { value: 'find', label: 'Making misplaced devices easier to locate' },
          { value: 'files', label: 'Sending files cleanly without slow Wi-Fi' },
          { value: 'audio', label: 'Switching earbuds smoothly between devices' },
          { value: 'second_screen', label: 'Turning my tablet into a travel second monitor' },
        ],
      },
    ],
    outcomeOptions: [
      'Get SmartThings Find & offline finding ready before your next trip',
      'Share photos and documents locally with Quick Share',
      'Keep Galaxy Buds switching smoothly across phone, tablet, and laptop',
      'Pack a tablet as a lightweight Second Screen for remote work',
    ],
  },
];
