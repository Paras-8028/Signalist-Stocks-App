'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useClerk, useUser } from '@clerk/nextjs';
import { ChevronDown, Loader2, LogOut, Settings, UserCog } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface UserDropdownProps {
    user?: {
        id?: string;
        name?: string;
        email?: string;
    };
    initialStocks?: StockWithWatchlistStatus[];
}

const UserDropdown = ({ user: propUser }: UserDropdownProps) => {
    const router = useRouter();
    const { user } = useUser();
    const { signOut, openUserProfile } = useClerk();
    const [open, setOpen] = useState(false);
    const [isSigningOut, setIsSigningOut] = useState(false);

    // Determine clean display name: Full Name -> First + Last -> First -> Username -> Prop Name -> Fallback
    const displayName =
        user?.fullName?.trim() ||
        [user?.firstName, user?.lastName].filter(Boolean).join(' ').trim() ||
        user?.firstName?.trim() ||
        user?.username?.trim() ||
        propUser?.name?.trim() ||
        'My Account';

    const displayEmail =
        user?.primaryEmailAddress?.emailAddress?.trim() ||
        propUser?.email?.trim() ||
        '';

    const initials =
        displayName
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase() || '')
            .join('') || 'A';

    const handleSignOut = async () => {
        if (isSigningOut) return;
        setIsSigningOut(true);

        try {
            try {
                localStorage.removeItem('hyperstocks_user_preferences');
                sessionStorage.removeItem('hyperstocks_onboarding_prompted');
            } catch {
                // Ignore storage access errors in restricted browser contexts
            }

            await signOut({ redirectUrl: '/' });
            setOpen(false);
        } catch (error) {
            console.error('[UserDropdown] Failed to sign out:', error);
            toast.error('Failed to sign out. Please try again.');
            setIsSigningOut(false);
        }
    };

    return (
        <DropdownMenu
            open={open}
            onOpenChange={(nextOpen) => {
                if (!isSigningOut) {
                    setOpen(nextOpen);
                }
            }}
        >
            <DropdownMenuTrigger asChild>
                <button
                    type="button"
                    aria-label="Open account menu"
                    className="group flex items-center gap-2 sm:gap-2.5 rounded-xl p-1 sm:pr-2 hover:bg-[#111B2E]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#35D6FF]/60 transition-all cursor-pointer"
                >
                    <Avatar className="h-8 w-8 sm:h-9 sm:w-9 ring-2 ring-[#35D6FF]/35 group-hover:ring-[#35D6FF]/70 transition-all shadow-md rounded-full">
                        <AvatarImage
                            src={user?.imageUrl}
                            alt={displayName}
                            className="object-cover"
                        />
                        <AvatarFallback className="bg-gradient-to-br from-[#7C5CFF] to-[#35D6FF] text-[#050816] text-xs font-bold">
                            {initials}
                        </AvatarFallback>
                    </Avatar>

                    <div className="hidden sm:flex flex-col text-left leading-tight select-none">
                        <span
                            className="text-xs font-semibold text-[#F4F7FF] truncate max-w-[100px] md:max-w-[125px] xl:max-w-[150px] transition-colors"
                            title={displayName}
                        >
                            {displayName}
                        </span>
                        <span className="text-[10px] text-[#94A3B8] font-medium tracking-wide">
                            Account
                        </span>
                    </div>

                    <ChevronDown className="hidden sm:block h-3.5 w-3.5 text-[#94A3B8] group-hover:text-[#35D6FF] transition-transform duration-200 group-data-[state=open]:rotate-180" />
                </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
                align="end"
                sideOffset={8}
                className="w-64 rounded-2xl border border-[rgba(148,163,184,0.18)] bg-[#0A101D]/95 p-1.5 text-[#F4F7FF] shadow-2xl backdrop-blur-2xl"
            >
                <DropdownMenuLabel className="px-2.5 py-2 font-normal">
                    <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9 ring-1 ring-[#35D6FF]/35 rounded-full shrink-0">
                            <AvatarImage
                                src={user?.imageUrl}
                                alt={displayName}
                                className="object-cover"
                            />
                            <AvatarFallback className="bg-gradient-to-br from-[#7C5CFF] to-[#35D6FF] text-[#050816] text-xs font-bold">
                                {initials}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col min-w-0">
                            <span className="text-xs font-semibold text-[#F4F7FF] truncate">
                                {displayName}
                            </span>
                            {displayEmail ? (
                                <span className="text-[11px] text-[#94A3B8] truncate">
                                    {displayEmail}
                                </span>
                            ) : (
                                <span className="text-[10px] text-[#94A3B8] tracking-wide">
                                    Signed in
                                </span>
                            )}
                        </div>
                    </div>
                </DropdownMenuLabel>

                <DropdownMenuSeparator className="my-1.5 bg-[rgba(148,163,184,0.14)]" />

                <DropdownMenuGroup>
                    <DropdownMenuItem
                        onSelect={() => openUserProfile()}
                        className="group/item flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-[#E2E8F0] hover:bg-[#111B2E]/80 hover:text-[#35D6FF] focus:bg-[#111B2E]/80 focus:text-[#35D6FF] transition-colors cursor-pointer"
                    >
                        <UserCog className="h-4 w-4 text-[#94A3B8] group-hover/item:text-[#35D6FF] group-focus/item:text-[#35D6FF] transition-colors" />
                        <span>Manage Account</span>
                    </DropdownMenuItem>

                    <DropdownMenuItem
                        onSelect={() => router.push('/settings')}
                        className="group/item flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-[#E2E8F0] hover:bg-[#111B2E]/80 hover:text-[#35D6FF] focus:bg-[#111B2E]/80 focus:text-[#35D6FF] transition-colors cursor-pointer"
                    >
                        <Settings className="h-4 w-4 text-[#94A3B8] group-hover/item:text-[#35D6FF] group-focus/item:text-[#35D6FF] transition-colors" />
                        <span>Settings</span>
                    </DropdownMenuItem>
                </DropdownMenuGroup>

                <DropdownMenuSeparator className="my-1.5 bg-[rgba(148,163,184,0.14)]" />

                <DropdownMenuItem
                    disabled={isSigningOut}
                    onSelect={(e) => {
                        e.preventDefault();
                        void handleSignOut();
                    }}
                    className="group/item flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-[#E2E8F0] hover:bg-[#FF5470]/12 hover:text-[#FF5470] focus:bg-[#FF5470]/12 focus:text-[#FF5470] transition-colors cursor-pointer"
                >
                    {isSigningOut ? (
                        <Loader2 className="h-4 w-4 animate-spin text-[#FF5470]" />
                    ) : (
                        <LogOut className="h-4 w-4 text-[#FF5470]" />
                    )}
                    <span>{isSigningOut ? 'Signing out...' : 'Sign Out'}</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
};

export default UserDropdown;
