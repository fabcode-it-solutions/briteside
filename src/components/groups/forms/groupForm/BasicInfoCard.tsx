import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';
import { Textarea } from '@/components/ui/TextArea';
import { useUserStore } from '@/stores/userStore';
import { GroupCategory, GroupFormData } from '@/types/group';
import { Plus } from 'lucide-react';
import Link from 'next/link';

interface BasicInfoCardProps {
  formData: GroupFormData;
  categories: GroupCategory[];
  categoriesLoading: boolean;
  disabled: boolean;
  onChange: <K extends keyof GroupFormData>(key: K, value: GroupFormData[K]) => void;
}

export function BasicInfoCard({
  formData,
  categories,
  categoriesLoading,
  disabled,
  onChange,
}: BasicInfoCardProps) {
  const isOrganizer = useUserStore(s => s.isOrganizer());
  return (
    <Card>
      <CardHeader className="!flex flex-row justify-between">
        <CardTitle>Basic Information</CardTitle>
        {!isOrganizer && (
          <Link
            href="/create-organizer-profile"
            className="inline-flex items-center  justify-center gap-2 whitespace-nowrap text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 text-primary-foreground h-9 rounded-md px-3 bg-primary hover:bg-primary/90"
          >
            <Plus className="h-4 w-4 mr-1" />
            Create Organizer Profile
          </Link>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* name */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Group Name *</label>
            <Input
              placeholder="Enter your group name..."
              value={formData.name}
              onChange={e => onChange('name', e.target.value)}
              disabled={disabled}
              required
            />
          </div>

          {/* categoryId */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Category *</label>
            <Select
              value={formData.categoryId}
              onValueChange={value => onChange('categoryId', value)}
              disabled={categoriesLoading || disabled}
            >
              <SelectTrigger>
                <SelectValue placeholder={categoriesLoading ? 'Loading…' : 'Select a category'} />
              </SelectTrigger>
              <SelectContent>
                {categories.map(cat => (
                  <SelectItem key={cat.id} value={cat.id}>
                    <div className="flex items-center gap-2">
                      {cat.emoji && <span className="text-base leading-none">{cat.emoji}</span>}
                      {cat.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* description */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Description *</label>
          <Textarea
            placeholder="Describe what your group is about, what activities you'll organize, and what kind of members you're looking for..."
            value={formData.description}
            onChange={e => onChange('description', e.target.value)}
            className="min-h-[100px]"
            disabled={disabled}
            required
          />
        </div>

        {/* maxMembers */}
        {/* <div className="space-y-2">
          <label className="text-sm font-medium">Maximum Members</label>
          <Input
            type="number"
            min="2"
            max="1000"
            placeholder="e.g. 50"
            value={formData.maxMembers}
            onChange={e => onChange('maxMembers', e.target.value)}
            disabled={disabled}
          />
          <p className="text-xs text-muted-foreground">Leave blank for unlimited.</p>
        </div> */}
      </CardContent>
    </Card>
  );
}
