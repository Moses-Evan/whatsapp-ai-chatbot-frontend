

import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetFooter,
  SheetClose,
} from "src/components/ui/sheet";
import { Avatar, AvatarImage, AvatarFallback } from "src/components/ui/avatar";
import { Button } from "src/components/ui/button";
import { Icon } from "@iconify/react";
import { Mailbox } from 'lucide-react';

import { Link } from "react-router";
import avatar from '@/assets/images/profile/avtar.webp';
export default function ProfileSheet() {


  return (
    <Sheet>
      {/* Trigger Button */}
      <SheetTrigger className="cursor-pointer hover:bg-primary/5 flex items-center justify-center rounded-full h-10 w-10">
        <Avatar className="h-8 w-8">
          <AvatarImage src={avatar} alt="profile" />
          <AvatarFallback>MC</AvatarFallback>
        </Avatar>
      </SheetTrigger>

      {/* Drawer Panel */}
      <SheetContent
        showCloseButton={false}
        side="right"
        className="border-s-0 w-full sm:max-w-80 max-w-60"
      >
        <SheetClose className="absolute top-5 end-5 p-2 hover:bg-primary/5 hover:text-primary rounded-full">
          <Icon icon="tabler:x" width={20} height={20} />
        </SheetClose>
        {/* Top Profile Section */}
        <div className="p-6 py-6">
          <div className="flex flex-col gap-4 justify-center items-center pt-10">
            <Avatar className="h-16 w-16">
              <AvatarImage
                src={avatar}
                alt="Profile"
                width={30}
                height={30}
              />
              <AvatarFallback>MC</AvatarFallback>
            </Avatar>

            <div className="text-center">
              <h6 className="text-lg font-semibold">Maya Chen</h6>
              <div className="flex items-center gap-2 justify-center">
                <Mailbox
                  size={18} className="text-muted-foreground"
                />
                <span className="text-sm font-normal text-muted-foreground">
                  demo@vinotech.com
                </span>
              </div>
            </div>
          </div>
        </div>

        <SheetFooter className="px-0 pb-6">
          <div className="border-t border-border w-full">
            <div className="rounded-sm pt-6 flex flex-col justify-center items-center gap-3">
              <div className="text-center">
                <h5 className="text-base font-semibold">Demo workspace</h5>
                <p className="mt-1 text-sm text-muted-foreground">Account access will be connected to your backend.</p>
              </div>

              <Button
                variant="secondary"
                nativeButton={false}
                render={<Link to="/login" />}
                className="text-primary"
              >
                Log out
              </Button>
            </div>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
