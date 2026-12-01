'use client'

import * as React from 'react'
import {
  Command as CommandPrimitive,
  CommandInput as InputPrimitive,
  CommandList as ListPrimitive,
  CommandEmpty as EmptyPrimitive,
  CommandGroup as GroupPrimitive,
  CommandSeparator as SeparatorPrimitive,
  CommandItem as ItemPrimitive,
} from 'cmdk'
import { cn } from '@/lib/utils'
import { Search } from 'lucide-react'

interface CommandProps extends React.ComponentPropsWithoutRef<typeof CommandPrimitive> {
  onSearch?: (value: string) => void
}

const Command = React.forwardRef<HTMLDivElement, CommandProps>(
  ({ className, onSearch, ...props }, ref) => (
    <CommandPrimitive
      ref={ref}
      className={cn(
        'flex h-[500px] w-full flex-col overflow-hidden rounded-md bg-popover text-popover-foreground',
        className
      )}
      {...props}
    />
  )
)
Command.displayName = CommandPrimitive.displayName

const CommandInput = React.forwardRef<
  React.ElementRef<typeof InputPrimitive>,
  React.ComponentPropsWithoutRef<typeof InputPrimitive>
>(({ className, ...props }, ref) => (
  <div className="flex items-center border-b px-3">
    <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
    <InputPrimitive
      ref={ref}
      className={cn(
        'flex h-10 w-full bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      {...props}
    />
  </div>
))
CommandInput.displayName = InputPrimitive.displayName

const CommandList = React.forwardRef<
  React.ElementRef<typeof ListPrimitive>,
  React.ComponentPropsWithoutRef<typeof ListPrimitive>
>(({ className, ...props }, ref) => (
  <ListPrimitive
    ref={ref}
    className={cn('max-h-[300px] overflow-y-auto overflow-x-hidden', className)}
    {...props}
  />
))
CommandList.displayName = ListPrimitive.displayName

const CommandEmpty = React.forwardRef<
  React.ElementRef<typeof EmptyPrimitive>,
  React.ComponentPropsWithoutRef<typeof EmptyPrimitive>
>(({ className, ...props }, ref) => (
  <EmptyPrimitive
    ref={ref}
    className={cn('py-6 text-center text-sm text-muted-foreground', className)}
    {...props}
  />
))
CommandEmpty.displayName = EmptyPrimitive.displayName

const CommandGroup = React.forwardRef<
  React.ElementRef<typeof GroupPrimitive>,
  React.ComponentPropsWithoutRef<typeof GroupPrimitive>
>(({ className, ...props }, ref) => (
  <GroupPrimitive
    ref={ref}
    className={cn('overflow-hidden p-1', className)}
    {...props}
  />
))
CommandGroup.displayName = GroupPrimitive.displayName

const CommandSeparator = React.forwardRef<
  React.ElementRef<typeof SeparatorPrimitive>,
  React.ComponentPropsWithoutRef<typeof SeparatorPrimitive>
>(({ className, ...props }, ref) => (
  <SeparatorPrimitive
    ref={ref}
    className={cn('-mx-1 h-px bg-border', className)}
    {...props}
  />
))
CommandSeparator.displayName = SeparatorPrimitive.displayName

const CommandItem = React.forwardRef<
  React.ElementRef<typeof ItemPrimitive>,
  React.ComponentPropsWithoutRef<typeof ItemPrimitive>
>(({ className, ...props }, ref) => (
  <ItemPrimitive
    ref={ref}
    className={cn(
      'relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus:outline-none disabled:pointer-events-none disabled:opacity-50',
      className
    )}
    {...props}
  />
))
CommandItem.displayName = ItemPrimitive.displayName

const CommandShortcut = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) => (
  <span
    className={cn('ml-auto text-xs tracking-widest text-muted-foreground', className)}
    {...props}
  />
)
CommandShortcut.displayName = 'CommandShortcut'

export {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandSeparator,
  CommandItem,
  CommandShortcut,
}