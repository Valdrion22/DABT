# Authentication Components

## No Account Modal

A Duolingo-style modal that appears when users click "Don't have an account?" on the login page.

### Features

✅ **Beautiful UI/UX Design**
- Smooth animations with Framer Motion
- Modern rounded corners and gradients
- Purple/Indigo color scheme matching the app theme
- Responsive design (mobile & desktop)

✅ **User Experience**
- Clear messaging: "Sorry! You can't create an account"
- Explains that Dabt is for registered schools only
- Provides guidance on how to get access
- Easy to close (X button or click outside)

✅ **Duolingo-Style Approach**
- Friendly but firm messaging
- Character illustration placeholder (ready for Omani character)
- Engaging visual design
- Positive tone despite restriction

### Components

1. **`no-account-modal.tsx`** - The modal component
2. **`AI-IMAGE-PROMPT.md`** - Detailed prompt for generating the Omani character illustration

### Usage

The modal is already integrated into the login page:

```tsx
import NoAccountModal from '@/components/auth/no-account-modal';

// In your component:
const [showNoAccountModal, setShowNoAccountModal] = useState(false);

// Button to trigger modal:
<button onClick={() => setShowNoAccountModal(true)}>
  ليس لديك حساب؟ إنشاء حساب جديد
</button>

// Modal component:
<NoAccountModal 
  isOpen={showNoAccountModal} 
  onClose={() => setShowNoAccountModal(false)} 
/>
```

### Next Steps

1. **Generate the Omani Character Illustration**
   - Use the prompt in `AI-IMAGE-PROMPT.md`
   - Generate with DALL-E 3, Midjourney, or similar
   - Save as `public/images/omani-character-no-account.png`

2. **Update the Modal to Use the Image**
   - Replace the emoji placeholder with the actual image
   - Import Next.js Image component
   - Update the illustration section

### Customization

You can easily customize:
- **Colors**: Change the gradient colors in the modal
- **Text**: Update the Arabic messages
- **Animation**: Adjust Framer Motion transition values
- **Size**: Modify the `max-w-md` class for different widths

### Design Philosophy

This component follows best practices for user experience:
- **Transparency**: Clearly explains why account creation isn't available
- **Guidance**: Provides next steps for users who need access
- **Delight**: Uses animation and illustration to soften the restriction
- **Cultural Sensitivity**: Designed for Omani users with appropriate character representation
