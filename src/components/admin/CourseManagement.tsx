import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit2, Trash2, BookOpen } from 'lucide-react';
import { toast } from 'sonner';

interface Course {
  id: string;
  name: string;
  stream?: string;
  duration?: string;
  eligibility?: string;
}

interface CourseManagementProps {
  institutionId: string;
  courses: Course[];
  onUpdate: (courses: Course[]) => void;
}

export function CourseManagement({ institutionId, courses, onUpdate }: CourseManagementProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    stream: '',
    duration: '',
    eligibility: '',
  });

  const handleOpenDialog = (course?: Course) => {
    if (course) {
      setEditingCourse(course);
      setFormData({
        name: course.name,
        stream: course.stream || '',
        duration: course.duration || '',
        eligibility: course.eligibility || '',
      });
    } else {
      setEditingCourse(null);
      setFormData({
        name: '',
        stream: '',
        duration: '',
        eligibility: '',
      });
    }
    setIsDialogOpen(true);
  };

  const handleSave = () => {
    if (!formData.name.trim()) {
      toast.error('Course name is required');
      return;
    }

    let updatedCourses: Course[];
    
    if (editingCourse) {
      // Update existing course
      updatedCourses = courses.map(c => 
        c.id === editingCourse.id 
          ? { ...c, ...formData }
          : c
      );
      toast.success('Course updated successfully');
    } else {
      // Add new course
      const newCourse: Course = {
        id: `course_${Date.now()}`,
        ...formData,
      };
      updatedCourses = [...courses, newCourse];
      toast.success('Course added successfully');
    }

    onUpdate(updatedCourses);
    setIsDialogOpen(false);
  };

  const handleDelete = (courseId: string) => {
    if (confirm('Are you sure you want to delete this course?')) {
      const updatedCourses = courses.filter(c => c.id !== courseId);
      onUpdate(updatedCourses);
      toast.success('Course deleted successfully');
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Courses Offered</CardTitle>
              <CardDescription>Manage courses and programs offered at your institution</CardDescription>
            </div>
            <Button onClick={() => handleOpenDialog()}>
              <Plus className="h-4 w-4 mr-2" />
              Add Course
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {courses.length > 0 ? (
            <div className="grid gap-4">
              {courses.map((course) => (
                <div 
                  key={course.id}
                  className="flex items-start justify-between p-4 border rounded-lg hover:border-primary transition-colors"
                >
                  <div className="flex items-start gap-4">
                    <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <BookOpen className="h-6 w-6 text-primary" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-semibold">{course.name}</h3>
                      <div className="flex flex-wrap gap-2">
                        {course.stream && (
                          <Badge variant="outline" className="text-xs">
                            Stream: {course.stream}
                          </Badge>
                        )}
                        {course.duration && (
                          <Badge variant="outline" className="text-xs">
                            Duration: {course.duration}
                          </Badge>
                        )}
                        {course.eligibility && (
                          <Badge variant="outline" className="text-xs">
                            Eligibility: {course.eligibility}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => handleOpenDialog(course)}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => handleDelete(course.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
              <h3 className="text-lg font-semibold mb-2">No courses added yet</h3>
              <p className="text-muted-foreground mb-4">
                Add courses to help students find the right programs
              </p>
              <Button onClick={() => handleOpenDialog()}>
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Course
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Course Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingCourse ? 'Edit Course' : 'Add New Course'}
            </DialogTitle>
            <DialogDescription>
              Provide details about the course or program
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="course-name">Course Name *</Label>
              <Input
                id="course-name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., B.Tech Computer Science"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="stream">Stream</Label>
                <Input
                  id="stream"
                  value={formData.stream}
                  onChange={(e) => setFormData({ ...formData, stream: e.target.value })}
                  placeholder="e.g., Engineering"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="duration">Duration</Label>
                <Input
                  id="duration"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  placeholder="e.g., 4 years"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="eligibility">Eligibility</Label>
              <Input
                id="eligibility"
                value={formData.eligibility}
                onChange={(e) => setFormData({ ...formData, eligibility: e.target.value })}
                placeholder="e.g., 10+2 with 75% in PCM"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              {editingCourse ? 'Update Course' : 'Add Course'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
