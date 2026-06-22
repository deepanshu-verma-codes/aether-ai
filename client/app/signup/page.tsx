import AuthForm from "@/components/AuthForm";

export default function SignUpPage() {
  return (
    <div className="w-full min-h-screen flex items-center justify-center relative overflow-hidden bg-background">
      <AuthForm mode="signup" />
    </div>
  );
}
