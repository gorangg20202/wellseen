import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DesktopSidebar, MobileNavigation, TopNavigation } from "@/components/ui/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { 
  User, 
  FileText, 
  Plus, 
  Shield, 
  Settings, 
  Heart, 
  PillBottle,
  Activity,
  Calendar,
  Lock,
  Share2,
  Download,
  Upload,
  Trash2
} from "lucide-react";

interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  timeOfDay: string;
  isActive: boolean;
}

interface EmrData {
  id: string;
  dataType: string;
  data: any;
  isShared: boolean;
  createdAt: string;
}

export default function Profile() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [showMedicationModal, setShowMedicationModal] = useState(false);
  const [showEmrModal, setShowEmrModal] = useState(false);
  const [medicationForm, setMedicationForm] = useState({
    name: '',
    dosage: '',
    frequency: '',
    timeOfDay: ''
  });
  const [emrForm, setEmrForm] = useState({
    dataType: '',
    data: '',
    isShared: false
  });

  // Fetch medications
  const { data: medications = [], isLoading: medicationsLoading } = useQuery<Medication[]>({
    queryKey: ['/api/medications'],
    retry: false,
  });

  // Fetch EMR data
  const { data: emrData = [], isLoading: emrLoading } = useQuery<EmrData[]>({
    queryKey: ['/api/emr-data'],
    retry: false,
  });

  // Create medication mutation
  const createMedicationMutation = useMutation({
    mutationFn: async (medicationData: any) => {
      await apiRequest('POST', '/api/medications', medicationData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/medications'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard'] });
      setShowMedicationModal(false);
      setMedicationForm({ name: '', dosage: '', frequency: '', timeOfDay: '' });
      toast({
        title: "Medication Added",
        description: "Your medication has been saved successfully!",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to save medication",
        variant: "destructive",
      });
    },
  });

  const handleMedicationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMedicationMutation.mutate(medicationForm);
  };

  const handleLogout = () => {
    window.location.href = '/api/logout';
  };

  const getDataTypeIcon = (dataType: string) => {
    switch (dataType.toLowerCase()) {
      case 'allergies': return <Heart className="w-4 h-4 text-red-500" />;
      case 'medications': return <PillBottle className="w-4 h-4 calm-purple" />;
      case 'conditions': return <FileText className="w-4 h-4 health-blue" />;
      case 'procedures': return <Activity className="w-4 h-4 wellness-green" />;
      default: return <FileText className="w-4 h-4 text-gray-500" />;
    }
  };

  const getDataTypeColor = (dataType: string) => {
    switch (dataType.toLowerCase()) {
      case 'allergies': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'medications': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400';
      case 'conditions': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'procedures': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  if (medicationsLoading || emrLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-health-blue border-t-transparent rounded-full animate-spin mb-4 mx-auto"></div>
          <p className="text-neutral-600 dark:text-neutral-400">Loading profile data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-gray-900">
      <DesktopSidebar />
      <MobileNavigation />
      
      <main className="md:ml-64 pb-20 md:pb-0">
        <TopNavigation user={user} />

        <div className="p-4 md:p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-neutral-800 dark:text-neutral-200">Profile & EMR Data</h1>
              <p className="text-neutral-600 dark:text-neutral-400">Manage your health profile and medical records</p>
            </div>
            <Button 
              variant="outline" 
              onClick={handleLogout}
              className="text-red-600 border-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
            >
              Sign Out
            </Button>
          </div>

          <Tabs defaultValue="profile" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="profile">Profile</TabsTrigger>
              <TabsTrigger value="medications">Medications</TabsTrigger>
              <TabsTrigger value="emr">EMR Data</TabsTrigger>
              <TabsTrigger value="privacy">Privacy</TabsTrigger>
            </TabsList>

            {/* Profile Tab */}
            <TabsContent value="profile">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <User className="w-5 h-5 health-blue mr-2" />
                      Personal Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="firstName">First Name</Label>
                        <Input 
                          id="firstName" 
                          value={user?.firstName || ''} 
                          readOnly
                          className="bg-gray-50 dark:bg-gray-800"
                        />
                      </div>
                      <div>
                        <Label htmlFor="lastName">Last Name</Label>
                        <Input 
                          id="lastName" 
                          value={user?.lastName || ''} 
                          readOnly
                          className="bg-gray-50 dark:bg-gray-800"
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="email">Email</Label>
                      <Input 
                        id="email" 
                        value={user?.email || ''} 
                        readOnly
                        className="bg-gray-50 dark:bg-gray-800"
                      />
                    </div>
                    <div>
                      <Label htmlFor="memberSince">Member Since</Label>
                      <Input 
                        id="memberSince" 
                        value={user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'} 
                        readOnly
                        className="bg-gray-50 dark:bg-gray-800"
                      />
                    </div>
                    <div className="pt-4 border-t">
                      <p className="text-sm text-neutral-600 dark:text-neutral-400">
                        Profile information is managed through your Replit account.
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Shield className="w-5 h-5 wellness-green mr-2" />
                      Account Status
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="text-center">
                      {user?.profileImageUrl ? (
                        <img 
                          src={user.profileImageUrl} 
                          alt="Profile" 
                          className="w-20 h-20 rounded-full object-cover mx-auto mb-4"
                        />
                      ) : (
                        <div className="w-20 h-20 bg-health-blue rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">
                          {(user?.firstName?.[0] || user?.email?.[0] || 'U').toUpperCase()}
                        </div>
                      )}
                      <Badge className="bg-wellness-green text-white">Premium Member</Badge>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-neutral-600 dark:text-neutral-400">Health Data Sync</span>
                        <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                          Active
                        </Badge>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-neutral-600 dark:text-neutral-400">AI Suggestions</span>
                        <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                          Enabled
                        </Badge>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-neutral-600 dark:text-neutral-400">Data Backup</span>
                        <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                          Daily
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Medications Tab */}
            <TabsContent value="medications">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center">
                      <PillBottle className="w-5 h-5 calm-purple mr-2" />
                      Medications & Supplements
                    </CardTitle>
                    <Dialog open={showMedicationModal} onOpenChange={setShowMedicationModal}>
                      <DialogTrigger asChild>
                        <Button className="bg-calm-purple hover:bg-purple-600">
                          <Plus className="w-4 h-4 mr-2" />
                          Add Medication
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle className="flex items-center">
                            <PillBottle className="w-5 h-5 mr-2 calm-purple" />
                            Add Medication
                          </DialogTitle>
                        </DialogHeader>
                        
                        <form onSubmit={handleMedicationSubmit} className="space-y-4">
                          <div>
                            <Label htmlFor="medicationName">Medication Name</Label>
                            <Input
                              id="medicationName"
                              placeholder="e.g., Vitamin D3, Aspirin"
                              value={medicationForm.name}
                              onChange={(e) => setMedicationForm({...medicationForm, name: e.target.value})}
                              required
                            />
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label htmlFor="dosage">Dosage</Label>
                              <Input
                                id="dosage"
                                placeholder="e.g., 1000 IU, 81mg"
                                value={medicationForm.dosage}
                                onChange={(e) => setMedicationForm({...medicationForm, dosage: e.target.value})}
                                required
                              />
                            </div>
                            <div>
                              <Label htmlFor="frequency">Frequency</Label>
                              <Select 
                                value={medicationForm.frequency} 
                                onValueChange={(value) => setMedicationForm({...medicationForm, frequency: value})}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="How often?" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="daily">Daily</SelectItem>
                                  <SelectItem value="twice-daily">Twice Daily</SelectItem>
                                  <SelectItem value="three-times-daily">Three Times Daily</SelectItem>
                                  <SelectItem value="weekly">Weekly</SelectItem>
                                  <SelectItem value="as-needed">As Needed</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          
                          <div>
                            <Label htmlFor="timeOfDay">Time of Day</Label>
                            <Select 
                              value={medicationForm.timeOfDay} 
                              onValueChange={(value) => setMedicationForm({...medicationForm, timeOfDay: value})}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="When to take?" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="morning">Morning</SelectItem>
                                <SelectItem value="afternoon">Afternoon</SelectItem>
                                <SelectItem value="evening">Evening</SelectItem>
                                <SelectItem value="bedtime">Bedtime</SelectItem>
                                <SelectItem value="with-meals">With Meals</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          
                          <Button 
                            type="submit" 
                            className="w-full bg-calm-purple hover:bg-purple-600"
                            disabled={createMedicationMutation.isPending}
                          >
                            {createMedicationMutation.isPending ? "Saving..." : "Save Medication"}
                          </Button>
                        </form>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardHeader>
                <CardContent>
                  {medications.length > 0 ? (
                    <div className="space-y-4">
                      {medications.map((medication) => (
                        <div key={medication.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                          <div className="flex items-center">
                            <div className="w-3 h-3 bg-wellness-green rounded-full mr-3"></div>
                            <div>
                              <h4 className="font-medium text-neutral-800 dark:text-neutral-200">
                                {medication.name}
                              </h4>
                              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                                {medication.dosage} • {medication.frequency} • {medication.timeOfDay}
                              </p>
                            </div>
                          </div>
                          <Button variant="ghost" size="sm">
                            <Settings className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <PillBottle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-neutral-800 dark:text-neutral-200 mb-2">
                        No medications added yet
                      </h3>
                      <p className="text-neutral-600 dark:text-neutral-400 mb-4">
                        Start by adding your current medications and supplements
                      </p>
                      <Button
                        className="bg-calm-purple hover:bg-purple-600"
                        onClick={() => setShowMedicationModal(true)}
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Your First Medication
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* EMR Data Tab */}
            <TabsContent value="emr">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center">
                      <FileText className="w-5 h-5 health-blue mr-2" />
                      Electronic Medical Records
                    </CardTitle>
                    <div className="flex gap-2">
                      <Button variant="outline">
                        <Upload className="w-4 h-4 mr-2" />
                        Import
                      </Button>
                      <Button className="bg-health-blue hover:bg-blue-600">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Record
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/30 rounded-lg border border-blue-200 dark:border-blue-800">
                    <div className="flex items-start">
                      <Shield className="w-5 h-5 health-blue mt-0.5 mr-3" />
                      <div>
                        <h4 className="font-medium text-neutral-800 dark:text-neutral-200 mb-1">
                          HIPAA Compliant Storage
                        </h4>
                        <p className="text-sm text-neutral-600 dark:text-neutral-400">
                          Your medical records are encrypted and securely stored. You control who has access to your data.
                        </p>
                      </div>
                    </div>
                  </div>

                  {emrData.length > 0 ? (
                    <div className="space-y-4">
                      {emrData.map((record) => (
                        <div key={record.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                          <div className="flex items-center">
                            <div className="w-10 h-10 bg-health-blue rounded-full flex items-center justify-center mr-3">
                              {getDataTypeIcon(record.dataType)}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-medium text-neutral-800 dark:text-neutral-200">
                                  {record.dataType.charAt(0).toUpperCase() + record.dataType.slice(1)}
                                </h4>
                                <Badge className={getDataTypeColor(record.dataType)}>
                                  {record.dataType}
                                </Badge>
                                {record.isShared && (
                                  <Badge variant="outline" className="text-wellness-green border-wellness-green">
                                    <Share2 className="w-3 h-3 mr-1" />
                                    Shared
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                                Added {new Date(record.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button variant="ghost" size="sm">
                              <Download className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Settings className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-neutral-800 dark:text-neutral-200 mb-2">
                        No medical records added yet
                      </h3>
                      <p className="text-neutral-600 dark:text-neutral-400 mb-4">
                        Start building your digital health profile by adding medical records
                      </p>
                      <div className="flex justify-center gap-3">
                        <Button variant="outline">
                          <Upload className="w-4 h-4 mr-2" />
                          Import Records
                        </Button>
                        <Button className="bg-health-blue hover:bg-blue-600">
                          <Plus className="w-4 h-4 mr-2" />
                          Add Manually
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Privacy Tab */}
            <TabsContent value="privacy">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Lock className="w-5 h-5 health-blue mr-2" />
                      Data Privacy Settings
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-neutral-800 dark:text-neutral-200">
                          Share Health Insights
                        </h4>
                        <p className="text-sm text-neutral-600 dark:text-neutral-400">
                          Allow anonymized data to improve AI suggestions
                        </p>
                      </div>
                      <Switch defaultChecked />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-neutral-800 dark:text-neutral-200">
                          Community Visibility
                        </h4>
                        <p className="text-sm text-neutral-600 dark:text-neutral-400">
                          Show your activity to friends and challenges
                        </p>
                      </div>
                      <Switch defaultChecked />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-neutral-800 dark:text-neutral-200">
                          Wellness Notifications
                        </h4>
                        <p className="text-sm text-neutral-600 dark:text-neutral-400">
                          Receive AI-powered health suggestions
                        </p>
                      </div>
                      <Switch defaultChecked />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-neutral-800 dark:text-neutral-200">
                          Data Export
                        </h4>
                        <p className="text-sm text-neutral-600 dark:text-neutral-400">
                          Download all your health data
                        </p>
                      </div>
                      <Button variant="outline" size="sm">
                        <Download className="w-4 h-4 mr-2" />
                        Export
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Share2 className="w-5 h-5 wellness-green mr-2" />
                      Data Sharing
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="p-4 bg-green-50 dark:bg-green-900/30 rounded-lg border border-green-200 dark:border-green-800">
                      <h4 className="font-medium text-neutral-800 dark:text-neutral-200 mb-2">
                        Healthcare Providers
                      </h4>
                      <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-3">
                        Share your health data with authorized medical professionals
                      </p>
                      <Button size="sm" className="bg-wellness-green hover:bg-green-600">
                        Manage Providers
                      </Button>
                    </div>

                    <div className="p-4 bg-blue-50 dark:bg-blue-900/30 rounded-lg border border-blue-200 dark:border-blue-800">
                      <h4 className="font-medium text-neutral-800 dark:text-neutral-200 mb-2">
                        Emergency Contacts
                      </h4>
                      <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-3">
                        Allow emergency access to critical health information
                      </p>
                      <Button size="sm" className="bg-health-blue hover:bg-blue-600">
                        Set Contacts
                      </Button>
                    </div>

                    <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <h4 className="font-medium text-neutral-800 dark:text-neutral-200 mb-2">
                        Research Participation
                      </h4>
                      <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-3">
                        Contribute to health research (completely anonymous)
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-neutral-600 dark:text-neutral-400">Participate</span>
                        <Switch />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
