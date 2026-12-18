import { dehydrate, HydrationBoundary } from "@tanstack/react-query";

import { Suspense } from 'react';
import { getQueryClient, trpc } from "@/trpc/server";

import { Navbar } from "@/modules/home/ui/components/navbar";
import { Footer } from "@/modules/home/ui/components/footer";

import { SearchFilters, SearchFiltersSkeleton  } from "@/modules/home/ui/components/search-filters";


interface Props {
    children: React.ReactNode;
};

const Layout= async ({ children }: Props) => {
    const queryClient = getQueryClient();
    void queryClient.prefetchQuery(
        trpc.categories.getMany.queryOptions(),
    );
    // รอ session ให้เสร็จฝั่ง server → Navbar กับ SearchFilters (ปุ่ม Library)
    // render ตรงกันทั้ง server/client ไม่เกิด hydration mismatch
    await queryClient.prefetchQuery(trpc.auth.session.queryOptions());

    return(
        <div className="flex flex-col min-h-screen">
            <HydrationBoundary state={dehydrate(queryClient)}>
            <Navbar />
            <Suspense fallback={<SearchFiltersSkeleton/>}>
                <SearchFilters/>
            </Suspense>
            </HydrationBoundary>
            <div className="flex-1 bg-[#F4F4F0]">
                {children}
            </div>
            <Footer/> 
        </div>
    );
}

export default Layout;