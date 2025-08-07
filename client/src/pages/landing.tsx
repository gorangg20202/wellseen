import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, Sparkles, TrendingUp, Users, Shield, Calendar } from "lucide-react";
import { Link } from "wouter";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50">
      {/* Header */}
      <header className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-blue-500 rounded-2xl flex items-center justify-center shadow-lg">
              <Heart className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-3xl font-light tracking-wide bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
              Wellseen
            </h1>
          </div>
          <Button 
            className="bg-gradient-to-r from-green-400 to-blue-500 hover:from-green-500 hover:to-blue-600 text-white px-6 py-3 rounded-full shadow-lg transition-all duration-300 hover:shadow-xl hover:scale-105"
            onClick={() => window.location.href = '/scroll'}
          >
            Begin
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <div className="w-20 h-20 bg-gradient-to-br from-green-300 to-blue-400 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl">
              <Heart className="w-10 h-10 text-white" />
            </div>
          </div>
          <h2 className="text-5xl md:text-7xl font-extralight leading-tight text-gray-800 mb-8 tracking-wide">
            <span className="block mb-2">Check in with yourself.</span>
            <span className="block bg-gradient-to-r from-green-500 to-blue-500 bg-clip-text text-transparent font-light">
              Heal with your community.
            </span>
          </h2>
          <p className="text-xl font-light text-gray-500 mb-12 max-w-2xl mx-auto leading-relaxed">
            Your AI wellness companion that understands your mood and creates personalized moments of care.
          </p>
          <Button 
            size="lg" 
            className="bg-gradient-to-r from-green-400 to-blue-500 hover:from-green-500 hover:to-blue-600 text-white text-lg px-12 py-6 h-auto rounded-full shadow-2xl transition-all duration-500 transform hover:scale-105 hover:shadow-green-200/50 font-light tracking-wide"
            onClick={() => window.location.href = '/scroll'}
          >
            Begin Your Journey
          </Button>
        </div>
      </section>

      {/* How It Works */}
      <section className="container mx-auto px-4 py-16">
        <h3 className="text-3xl font-bold text-center text-gray-900 mb-12">How Wellseen Works</h3>
        <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <Card className="border-green-200 hover:shadow-lg transition-shadow">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 wellseen-bg rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="w-8 h-8 text-white" />
              </div>
              <h4 className="text-xl font-semibold text-gray-900 mb-3">1. Check In</h4>
              <p className="text-gray-600">Tell us how you're feeling today. Our mood tracker helps you understand your emotional patterns.</p>
            </CardContent>
          </Card>

          <Card className="border-green-200 hover:shadow-lg transition-shadow">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 wellseen-bg rounded-full flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <h4 className="text-xl font-semibold text-gray-900 mb-3">2. Get AI Suggestions</h4>
              <p className="text-gray-600">Receive personalized wellness recommendations based on your mood, goals, and health data.</p>
            </CardContent>
          </Card>

          <Card className="border-green-200 hover:shadow-lg transition-shadow">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 wellseen-bg rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="w-8 h-8 text-white" />
              </div>
              <h4 className="text-xl font-semibold text-gray-900 mb-3">3. Track Progress</h4>
              <p className="text-gray-600">Monitor your wellness journey with insights and patterns that help you improve over time.</p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Monetizable Feature */}
      <section className="container mx-auto px-4 py-16">
        <div className="max-w-2xl mx-auto text-center">
          <Card className="border-2 border-green-300 bg-gradient-to-br from-green-50 to-green-100">
            <CardContent className="p-8">
              <div className="w-20 h-20 wellseen-bg rounded-full flex items-center justify-center mx-auto mb-6">
                <Calendar className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Daily Wellness Reports</h3>
              <p className="text-gray-600 mb-6">
                Get personalized daily insights, mood patterns, and AI-powered recommendations delivered to your inbox.
              </p>
              <div className="text-3xl font-bold wellseen-primary mb-4">$15/month</div>
              <Button 
                size="lg" 
                className="wellseen-bg hover:bg-green-600 mb-2"
                disabled
              >
                Coming Soon
              </Button>
              <p className="text-sm text-gray-500">Join our waitlist to be notified</p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Coming Soon Features */}
      <section className="container mx-auto px-4 py-16 bg-gray-50 rounded-2xl mx-4">
        <h3 className="text-3xl font-bold text-center text-gray-900 mb-12">Coming Soon</h3>
        <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <Card className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6 text-center">
              <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h4 className="text-lg font-semibold text-gray-900 mb-2">EMR Integration</h4>
              <p className="text-gray-600 text-sm">Securely connect with your healthcare providers and share wellness insights.</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6 text-center">
              <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Friend Challenges</h4>
              <p className="text-gray-600 text-sm">Join wellness challenges with friends and build supportive communities.</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6 text-center">
              <Heart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h4 className="text-lg font-semibold text-gray-900 mb-2">On-Demand Medical Support</h4>
              <p className="text-gray-600 text-sm">Access professional medical support and guidance when you need it most.</p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-2xl mx-auto">
          <h3 className="text-3xl font-bold text-gray-900 mb-4">Ready to Transform Your Wellness?</h3>
          <p className="text-lg text-gray-600 mb-8">
            Join thousands of users who are already improving their mental and physical health with Wellseen.
          </p>
          <div className="space-y-4">
            <Button 
              size="lg" 
              className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white text-lg px-8 py-4 h-auto rounded-full shadow-lg transition-all duration-300 transform hover:scale-105"
              onClick={() => window.location.href = '/check-in'}
            >
              Start Your Check-In - It's Free
            </Button>
            <div className="mt-4">
              <Button 
                variant="outline"
                size="lg" 
                className="border-green-500 text-green-600 hover:bg-green-50 text-lg px-8 py-4 h-auto rounded-full"
                onClick={() => window.open('https://docs.google.com/forms/d/e/1FAIpQLSeQ_JL5LsnS_uajh1CBbNJaKNBNuxHplYQj0wYjgrkB0914YQ/viewform?usp=dialog', '_blank')}
              >
                Join the Waitlist
              </Button>
            </div>
            <div className="flex items-center justify-center space-x-4 text-sm text-gray-500">
              <span>✓ No credit card required</span>
              <span>✓ Private & secure</span>
              <span>✓ Start in 30 seconds</span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-8 border-t border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 wellseen-bg rounded-full flex items-center justify-center">
              <Heart className="w-5 h-5 text-white" />
            </div>
            <span className="font-semibold wellseen-primary">Wellseen</span>
          </div>
          <div className="text-sm text-gray-500">
            © 2024 Wellseen. Your wellness, reimagined.
          </div>
        </div>
      </footer>
    </div>
  );
}