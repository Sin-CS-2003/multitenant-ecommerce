"use client";

import z from "zod";
import Link from "next/link";
import { toast } from "sonner";
import { Poppins  } from "next/font/google";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ArrowLeftIcon } from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { LanguageSwitcher } from "@/components/language-switcher";
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";

import { registerSchema } from "../../schemas";


const poppins = Poppins ({
  subsets: ["latin"],
  weight:["700"],

});

export const SignUpView = () => {
    const { t } = useI18n();

    const router = useRouter();

    const trpc = useTRPC();
    const queryClient = useQueryClient();
    const register = useMutation(trpc.auth.register.mutationOptions({
        onError: (error) => {
            toast.error(error.message);
        },

        onSuccess:async () => {
            await queryClient.invalidateQueries(trpc.auth.session.queryFilter()); 
            router.push("/");
        },
    }));

    const form = useForm<z.infer<typeof registerSchema>>({
        mode: "all",
        resolver: zodResolver(registerSchema),
        defaultValues:{
            email:"",
            password:"",
            username:"",
        },
    });

    const onSubmit = (values: z.infer<typeof registerSchema>) =>{
        register.mutate(values);
    }

    const username = form.watch("username");

    return (
        <div className="grid grid-cols-1 lg:grid-cols-5">
            <div className="bg-[#F4f4f0] h-screen w-full lg:col-span-3 overflow-y-auto">
                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        className="flex flex-col gap-8 p-4 lg:p-16"
                    >
                        <div className="flex items-center justify-between mb-8">
                            <Link
                                href="/"
                                aria-label={t("auth.backToStore")}
                                title={t("auth.backToStore")}
                                className="group flex items-center gap-3"
                            >
                                <span className="inline-flex size-10 items-center justify-center rounded-full border-2 border-black bg-white transition-all group-hover:bg-pink-400 group-hover:-translate-x-1 group-hover:shadow-[3px_3px_0_0_rgba(0,0,0,1)]">
                                    <ArrowLeftIcon className="size-5" />
                                </span>
                                <span className="flex flex-col leading-tight">
                                    <span className={cn("text-2xl font-semibold", poppins.className)}>
                                        Central Art
                                    </span>
                                    <span className="text-xs text-muted-foreground group-hover:text-black">
                                        {t("auth.backToStore")}
                                    </span>
                                </span>
                            </Link>
                            <div className="flex items-center gap-2">
                            <LanguageSwitcher />
                            <Button
                                asChild
                                variant="ghost"
                                size="sm"
                                className="text-base border-none underline"
                            >
                                <Link prefetch href="/sign-in">
                                    {t("auth.signIn")}
                                </Link>
                            </Button>
                            </div>
                        </div>
                        <h1 className="text-4xl font-medium">
                            {t("auth.joinHeadline")}
                        </h1>
                        <FormField
                            name= "username"
                            render= {({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-base">{t("auth.username")}</FormLabel>
                                    <FormControl>
                                        <Input {...field}/>
                                    </FormControl>
                                    <FormDescription
                                    className={cn("hidden", true && "block")}
                                    >
                                        {t("auth.storeUrl")}&nbsp;
                                        {/* TODO: Use proper method to generate preview url*/}
                                        <strong>{username}</strong>.shop.com
                                    </FormDescription>
                                    <FormMessage/>
                                </FormItem>
                            )}
                        />
                        <FormField
                            name= "email"
                            render= {({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-base">{t("auth.email")}</FormLabel>
                                    <FormControl>
                                        <Input {...field}/>
                                    </FormControl>

                                    <FormMessage/>
                                </FormItem>
                            )}
                        />
                        <FormField
                            name= "password"
                            render= {({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-base">{t("auth.password")}</FormLabel>
                                    <FormControl>
                                        <Input {...field} type="password" />
                                    </FormControl>

                                    <FormMessage/>
                                </FormItem>
                            )}
                        />
                        <Button
                            disabled={register.isPending}
                            type="submit"
                            size="lg"
                            variant="elevated"
                            className="bg-black text-white hover:bg-pink-400 hover:text-primary"
                        >
                            {t("auth.createAccount")}
                        </Button>
                    </form>
                </Form>
            </div>
            <div 
                className="h-screen w-full lg:col-span-2 hidden lg:block"
                style={{
                    backgroundImage: "url('/auth-bg.png')",
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                }}    
            >
            </div>
        </div>
    );
}; 