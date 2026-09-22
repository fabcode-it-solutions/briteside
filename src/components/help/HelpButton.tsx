import React, { useState } from 'react';
import { Button } from '../ui/Button';
import { BookOpen, ChevronRight, HelpCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/Dialog';
import Link from 'next/link';
import { Card, CardContent } from '../ui/Card';

const HelpButton = () => {
  const [helpDialogOpen, setHelpDialogOpen] = useState(false);
  return (
    <>
      <div>
        <Button variant="outline" onClick={() => setHelpDialogOpen(true)}>
          <HelpCircle className="h-4 w-4 mr-2" />
          Help
        </Button>
      </div>
      <Dialog open={helpDialogOpen} onOpenChange={setHelpDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Event Help Center</DialogTitle>
            <DialogDescription>Find answers and guides for managing your events.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <Link href="/event-faq" onClick={() => setHelpDialogOpen(false)}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                      <HelpCircle className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">FAQs</p>
                      <p className="text-sm text-muted-foreground">Common questions about events</p>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </CardContent>
              </Card>
            </Link>
            <Link href="/event-how-to" onClick={() => setHelpDialogOpen(false)}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                      <BookOpen className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">How To&rsquo;s</p>
                      <p className="text-sm text-muted-foreground">Step-by-step event guides</p>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </CardContent>
              </Card>
            </Link>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default HelpButton;
