import { LoaderIcon } from "lucide-react";
import { useInfiniteQuery } from "@tanstack/react-query";

import { useTRPC } from "@/trpc/client";
import { DEFAULT_LIMIT } from "@/constants";
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils";

interface TagsFilterProps {
    value?:string[] | null;
    onChange:(value: string[]) => void;
}

export const TagsFilter =  ({ value, onChange }: TagsFilterProps) => {
    const trpc = useTRPC();
    const { 
        data, 
        isLoading, 
        fetchNextPage, 
        hasNextPage, 
        isFetchingNextPage 
    } = useInfiniteQuery(trpc.tags.getMany.infiniteQueryOptions({
        limit: DEFAULT_LIMIT,
    },
    {
        getNextPageParam: (lastPage) => {
            return lastPage.docs.length > 0 ? lastPage.nextPage : undefined;
        },
    }
    ));

    const onClick = (tag: string) =>  {
        if (value?.includes(tag)){
            onChange(value?.filter((t) => t !== tag) || []);
        } else {
            onChange([...(value || []), tag]);
        }
    };

    const allTags = data?.pages.flatMap((page) => page.docs) ?? [];
    const colorTags = allTags.filter((tag) => tag.colorCode);
    const plainTags = allTags.filter((tag) => !tag.colorCode);

    return(
        <div className="flex flex-col gap-y-2">
            {isLoading ? (
                <div className="flex items-center justify-center p-4">
                    <LoaderIcon className="size-4 animate-spin"/>
                </div>
            ) : (
                <>
                    {/* แท็กที่มีรหัสสี → แสดงแค่วงกลมสี ไม่แสดงชื่อ (ชื่ออยู่ใน tooltip / screen reader) */}
                    {colorTags.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                            {colorTags.map((tag) => {
                                const selected = !!value?.includes(tag.name);
                                return (
                                    <button
                                        key={tag.id}
                                        type="button"
                                        title={tag.name}
                                        aria-label={tag.name}
                                        aria-pressed={selected}
                                        onClick={() => onClick(tag.name)}
                                        className={cn(
                                            "size-8 rounded-full border transition cursor-pointer",
                                            selected
                                                ? "ring-2 ring-black ring-offset-2"
                                                : "hover:ring-2 hover:ring-black/30 hover:ring-offset-2"
                                        )}
                                        style={{ backgroundColor: tag.colorCode! }}
                                    />
                                );
                            })}
                        </div>
                    )}
                    {/* แท็กที่ยังไม่ใส่สี → แสดงแบบเดิม (ชื่อ + ช่องติ๊ก) ไม่งั้นจะเลือกไม่ได้ */}
                    {plainTags.map((tag) => (
                        <div
                            key={tag.id}
                            className="flex items-center justify-between cursor-pointer"
                            onClick={() => onClick(tag.name)}
                        >
                            <p className="font-medium">{tag.name}</p>
                            <Checkbox
                                checked={value?.includes(tag.name)}
                                onCheckedChange={() => onClick(tag.name)}
                            />
                        </div>
                    ))}
                </>
            )}
            {hasNextPage && (
                <button
                    disabled={isFetchingNextPage}
                    onClick={() => fetchNextPage() }
                    className="underline font-medium justify-start text-start disabled:opacity-50 cursor-pointer"
                >
                    Load more...
                </button>
            )}
        </div>
    );
};