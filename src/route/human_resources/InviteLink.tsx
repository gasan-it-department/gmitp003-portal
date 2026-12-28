import { useId, useState } from "react";
import { useParams, useNavigate } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { useForm, useFieldArray } from "react-hook-form";
import { getCurrentDateISOstring } from "@/utils/date";
import axios from "@/db/axios";
//
import {
  FormControl,
  Form,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Modal from "@/components/custom/Modal";
import ApplicantTaggedItem from "@/layout/human_resources/item/ApplicantTaggedItem";
import { TooltipProvider } from "@/components/ui/tooltip";
import { toast } from "sonner";
//icons
import { CircleAlert, Plus, Send, Tags, Trash } from "lucide-react";
//
import type { InvitationLinkProps, AddUserProps } from "@/interface/data";
import { AddUserSchema } from "@/interface/zod";

//statements
import { getInvitationLink } from "@/db/statement";
//utils
import { fileSizeConverter } from "@/utils/helper";
import { invitationErrorMessage } from "@/utils/helper";
import { formatDate } from "@/utils/date";
import { zodResolver } from "@hookform/resolvers/zod";
import ApplicantTagsSelect from "@/layout/human_resources/ApplicantTagsSelect";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import PublicMunicipalSelect from "@/layout/PublicMunicipalSelect";
import PublicBarangaySelect from "@/layout/PublicBarangaySelect";
import PublicProvinceSelect from "@/layout/PublicProvinceSelect";
import PublicRegionSelect from "@/layout/PublicRegionSelect";

const InviteLink = () => {
  const [onOpen, setOnOpen] = useState(0);
  const [submittedId, setSubmittedId] = useState("");
  const [uploadingFiles, setUploadingFiles] = useState<{
    [key: string]: boolean;
  }>({});
  const { invitationId } = useParams<{ invitationId: string }>();
  const uniqueId = useId();
  const workExpId = useId();
  const eligibityId = useId();
  const voluntaryId = useId();
  const trainingId = useId();
  const nav = useNavigate();

  const { data, isFetching } = useQuery<{
    data: InvitationLinkProps;
    error: number;
    message: string;
  }>({
    queryKey: ["invitationLink", invitationId],
    queryFn: () => getInvitationLink(invitationId!, "your_token_here"),
    enabled: !!invitationId,
    refetchOnMount: false,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
  });

  const form = useForm<AddUserProps>({
    resolver: zodResolver(AddUserSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      middleName: "",
      gender: "",
      telephoneNumber: "",
      umidNo: "",
      pagIbigNo: "",
      philHealthNo: "",
      philSys: "",
      tinNo: "",
      agencyNo: "",
      weight: "",
      height: "",
      bloodType: "",
      father: {
        surname: "",
        firstname: "",
      },
      mother: {
        surname: "",
        firstname: "",
      },
      experience: [],
      civiService: [],
      children: [],
      vocational: {
        from: "",
        to: "",
        name: "",
        highestAttained: "",
        yearGraduate: "",
        records: "",
      },
      citizenship: {
        by: "byBirth",
        country: "",
        citizenship: "filipino",
      },
      civilStatus: "",
      elementary: {
        from: "",
        to: "",
        name: "",
        highestAttained: "",
        yearGraduate: "",
        records: "",
        course: "",
      },
      secondary: {
        from: "",
        to: "",
        name: "",
        highestAttained: "",
        yearGraduate: "",
        records: "",
        course: "",
      },
      college: {
        from: "",
        to: "",
        name: "",
        highestAttained: "",
        yearGraduate: "",
        records: "",
        course: "",
      },
      graduateCollege: {
        from: "",
        to: "",
        name: "",
        highestAttained: "",
        yearGraduate: "",
        records: "",
        course: "",
      },
      assets: [],
      profilePicture: undefined,
      // CS Form 212 sections VI–VIII, references, gov ID, disclosures.
      voluntaryWork: [],
      learningDev: [],
      otherInfo: { specialSkills: "", distinctions: "", memberships: "" },
      references: [
        { name: "", residentialAddress: "", contact: "" },
        { name: "", residentialAddress: "", contact: "" },
        { name: "", residentialAddress: "", contact: "" },
      ],
      govId: { type: "", number: "", dateIssuance: "", placeIssuance: "" },
      disclosures: {
        relatedThirdDegree: false,
        relatedFourthDegree: false,
        relatedDetails: "",
        guiltyAdmin: false,
        guiltyAdminDetails: "",
        criminallyCharged: false,
        criminalDetails: "",
        criminalDateFiled: "",
        criminalStatus: "",
        convicted: false,
        convictedDetails: "",
        separatedFromService: false,
        separatedDetails: "",
        candidateLastYear: false,
        candidateDetails: "",
        resignedToCampaign: false,
        resignedDetails: "",
        immigrant: false,
        immigrantDetails: "",
        indigenousMember: false,
        indigenousDetails: "",
        pwd: false,
        pwdId: "",
        soloParent: false,
        soloParentId: "",
      },
    },
  });

  const {
    handleSubmit,
    control,
    formState: { isSubmitting },
    resetField,
    watch,
    setValue,
  } = form;

  const handleOnSubmit = async (data: AddUserProps) => {
    console.log(data);
    toast.success("Submitted Successfully", {
      position: "top-center",
    });
  };

  const permanentRegionId = watch("permanentAddress.regionCode");
  const permanentProvinceId = watch("permanentAddress.province");
  const permanentMunicipalityCityId = watch(
    "permanentAddress.cityMunicipality",
  );
  const citizenship = watch("citizenship.citizenship");

  const residentialRegionId = watch("residentialAddress.regionCode");
  const residentialProvinceId = watch("residentialAddress.province");
  const residentialMunicipalityCityId = watch(
    "residentialAddress.cityMunicipality",
  );

  const {
    fields: childrenFields,
    append: appendChild,
    remove: removeChild,
  } = useFieldArray({
    control,
    name: "children",
  });

  const {
    fields: workExperienceFields,
    append: appendWork,
    remove: removeWork,
  } = useFieldArray({
    control,
    name: "experience",
  });

  const {
    fields: tagFields,
    append: appendTag,
    remove: removeTag,
  } = useFieldArray({
    control,
    name: "tags",
  });

  const {
    fields: eligibilityFields,
    append: appendEligibility,
    remove: removeEligibility,
  } = useFieldArray({
    control,
    name: "civiService",
  });

  const assets = useFieldArray({
    control,
    name: "assets",
  });

  const {
    fields: voluntaryFields,
    append: appendVoluntary,
    remove: removeVoluntary,
  } = useFieldArray({ control, name: "voluntaryWork" });

  const {
    fields: trainingFields,
    append: appendTraining,
    remove: removeTraining,
  } = useFieldArray({ control, name: "learningDev" });

  const {
    fields: referenceFields,
    append: appendReference,
    remove: removeReference,
  } = useFieldArray({ control, name: "references" });

  // Renders one Page-4 disclosure: a Yes/No checkbox + a details input that
  // appears only when checked. `name`/`detailsName` are paths under `disclosures`.
  const discItem = (
    name: string,
    label: string,
    detailsName: string,
    detailPlaceholder = "If YES, give details",
  ) => (
    <div className="border border-gray-200 rounded-lg p-4 bg-white space-y-3">
      <FormField
        control={control}
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        name={`disclosures.${name}` as any}
        render={({ field }) => (
          <FormItem className="flex items-start gap-3 space-y-0">
            <FormControl>
              <Checkbox
                checked={!!field.value}
                onCheckedChange={field.onChange}
              />
            </FormControl>
            <FormLabel className="text-sm font-normal leading-snug text-gray-700">
              {label}
            </FormLabel>
          </FormItem>
        )}
      />
      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
      {watch(`disclosures.${name}` as any) && (
        <FormField
          control={control}
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          name={`disclosures.${detailsName}` as any}
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Input placeholder={detailPlaceholder} {...field} />
              </FormControl>
            </FormItem>
          )}
        />
      )}
    </div>
  );

  const handleRemoveFile = (index: number) => {
    assets.remove(index);
  };

  const handleDownloadFile = (file: any) => {
    const url = URL.createObjectURL(file.file);
    const link = document.createElement("a");
    link.href = url;
    link.download = file.file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url); // Clean up
  };

  const handlePreviewFile = (file: any) => {
    const url = URL.createObjectURL(file.file);

    if (file.file.type.includes("image")) {
      window.open(url, "_blank");
    } else if (file.file.type === "application/pdf") {
      window.open(url, "_blank");
    } else {
      handleDownloadFile(file);
    }

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const files = event.target.files;
    if (!files) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      if (file.size > 10 * 1024 * 1024) {
        toast.error(`File "${file.name}" exceeds 10MB limit`);
        continue;
      }

      const allowedTypes = [
        "application/pdf",
        "image/jpeg",
        "image/png",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ];
      if (!allowedTypes.includes(file.type)) {
        toast.error(`File "${file.name}" has unsupported format`);
        continue;
      }
      setUploadingFiles((prev) => ({ ...prev, [file.name]: true }));

      try {
        await new Promise((resolve) => setTimeout(resolve, 1000));

        assets.append({
          file: file, // This matches z.file() in your schema
          title: file.name, // This matches z.string() in your schema
        });

        toast.success(`File "${file.name}" uploaded successfully`);
      } catch (error) {
        toast.error(`Failed to upload "${file.name}"`);
      } finally {
        setUploadingFiles((prev) => ({ ...prev, [file.name]: false }));
      }
    }

    event.target.value = "";
  };

  const handleProfilePictureUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];

    // Basic validation
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Picture must be less than 5MB");
      return;
    }

    if (!file.type.includes("image")) {
      toast.error("Please select an image file");
      return;
    }

    setValue("profilePicture", file);
    toast.success("Profile picture uploaded");

    event.target.value = "";
  };

  // Handler functions
  const handleAddEligibility = () => {
    appendEligibility({
      id: `${eligibityId}-${eligibilityFields.length}`,
      title: "",
      rating: "",
      dateExami: undefined,
      placeOfExam: "",
      licenceNumber: "",
      licenceValidity: undefined,
    });
  };

  const handleCheckTags = (tag: string) => {
    const check = tagFields.findIndex((item) => item.tag === tag);
    return { res: check !== -1, index: check };
  };

  const handleAddTag = (tag: string, cont: string) => {
    const check = handleCheckTags(tag);
    if (check.res) {
      removeTag(check.index);
      return;
    }
    appendTag({ tag, cont });
  };

  const handleAddChild = () => {
    appendChild({
      id: `${uniqueId}-${childrenFields.length}`,
      fullname: "",
      dateOfBirth: undefined,
    });
  };

  const handleAddWorkExperience = () => {
    appendWork({
      id: `${workExpId}-${workExperienceFields.length}`,
      from: "",
      to: "",
      department: "",
      position: "",
      status: "",
      govService: false,
    });
  };

  const onSubmit = async (dataInput: AddUserProps) => {
    if (!data) {
      throw new Error("DATA NOT FOUND");
    }
    try {
      const formData = new FormData();
      if (dataInput.assets && dataInput.assets.length > 0) {
        dataInput.assets.forEach((item, index) => {
          formData.append("files", item.file);
          formData.append(`fileTitles[${index}]`, item.title);
        });
      }
      formData.append("invitationId", data.data.id);
      formData.append("lineId", data.data.lineId);
      formData.append("municipalId", data.data.line.municipal.id);

      dataInput.profilePicture &&
        formData.append("profilePicture", dataInput.profilePicture);

      // Objects the backend parses as JSON strings (not nested form keys).
      // otherInfo is stored as a single-element Json[] to match the column.
      formData.append("govId", JSON.stringify(dataInput.govId ?? {}));
      formData.append(
        "disclosures",
        JSON.stringify(dataInput.disclosures ?? {}),
      );
      formData.append(
        "otherInfo",
        JSON.stringify(dataInput.otherInfo ? [dataInput.otherInfo] : []),
      );

      Object.entries(dataInput).forEach(([key, value]) => {
        if (key === "assets") return;
        if (key === "govId" || key === "disclosures" || key === "otherInfo")
          return;

        if (value instanceof Date) {
          formData.append(key, value.toISOString());
        } else if (Array.isArray(value)) {
          formData.append(key, JSON.stringify(value));
        } else if (typeof value === "object" && value !== null) {
          Object.entries(value).forEach(([nestedKey, nestedValue]) => {
            if (nestedValue instanceof Date) {
              formData.append(
                `${key}[${nestedKey}]`,
                nestedValue.toISOString(),
              );
            } else {
              // Never send the literal string "undefined"/"null" for blank
              // fields — it gets stored and printed onto the PDS.
              formData.append(
                `${key}[${nestedKey}]`,
                nestedValue == null ? "" : String(nestedValue),
              );
            }
          });
        } else {
          formData.append(key, value == null ? "" : String(value));
        }
      });

      const response = await axios.post(
        "/invitation/line/submition",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );

      if (response.status !== 200) {
        throw new Error(response.data.message);
      }

      // Success — keep the new application id so the success modal can show a
      // trackable link, then close the confirm modal and show the success one.
      setSubmittedId(response.data?.applicationId ?? "");
      setOnOpen(3);
      toast.success("Application submitted successfully!", {
        position: "top-center",
      });
    } catch (error) {
      toast.error("Submission failed. Please try again.", {
        position: "top-center",
      });
      throw error;
    }
  };

  const expirationDate = data?.data?.expiresAt
    ? new Date(data.data.expiresAt)
    : null;

  // Loading and Error States
  if (isFetching) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-full max-w-2xl bg-white rounded-lg shadow-sm p-8 text-center">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto"></div>
          </div>
          <p className="text-gray-600 mt-4">Loading application form...</p>
        </div>
      </div>
    );
  }

  if (data?.error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="w-full max-w-2xl bg-white rounded-lg shadow-sm p-8 text-center">
          <div className="flex justify-center mb-6">
            <CircleAlert size={80} className="text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-red-600 mb-4">
            Application Error
          </h2>
          <p className="text-red-500 font-medium mb-6">
            {invitationErrorMessage[data.error]}
          </p>
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-left">
            <h3 className="font-semibold text-gray-800 mb-4">
              Application Link Information
            </h3>
            <div className="space-y-2 text-sm text-gray-600">
              <p>
                <span className="font-medium">Code:</span> {data.data.code}
              </p>
              <p>
                <span className="font-medium">Date Created:</span>{" "}
                {formatDate(data.data.createdAt)}
              </p>
              <p>
                <span className="font-medium">Date Expiry:</span>{" "}
                {formatDate(data.data.expiresAt)}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!data?.data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-full max-w-2xl bg-yellow-50 border border-yellow-200 rounded-lg p-8 text-center">
          <CircleAlert size={48} className="text-yellow-600 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-yellow-800 mb-2">
            No Invitation Found
          </h2>
          <p className="text-yellow-700">
            The requested invitation link could not be found or has expired.
          </p>
        </div>
      </div>
    );
  }

  if (
    data.data.status === 0 ||
    (expirationDate && expirationDate < getCurrentDateISOstring())
  ) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-full max-w-2xl bg-yellow-50 border border-yellow-200 rounded-lg p-8 text-center">
          <CircleAlert size={48} className="text-yellow-600 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-yellow-800 mb-2">
            Invitation link suspended or expired
          </h2>
          <p className="text-yellow-700">
            The requested invitation link could suspended or expired.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <TooltipProvider>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
            <div className="text-center">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                PERSONAL DATA FORM
              </h1>

              <p className="text-gray-600 mb-4">
                Please fill out all required fields.
              </p>
              <div className="flex flex-col sm:flex-row justify-center items-center gap-4 text-sm text-gray-500">
                <span>
                  {/* Invitation ID: <strong>{data.data.id}</strong> */}
                </span>
                {/* <span>
                  Expires: <strong>{formatDate(data.data.expiresAt)}</strong>
                </span> */}
              </div>
            </div>
          </div>

          <Form {...form}>
            <form onSubmit={handleSubmit(handleOnSubmit)} className="space-y-8">
              {/* Personal Information */}
              <Section title="Personal Information">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={control}
                    name="lastName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700">
                          Last Name *
                        </FormLabel>
                        <FormControl>
                          <Input
                            className="bg-white border-gray-300 focus:border-blue-500"
                            {...field}
                            placeholder="Enter your last name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={control}
                    name="firstName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700">
                          First Name *
                        </FormLabel>
                        <FormControl>
                          <Input
                            className="bg-white border-gray-300 focus:border-blue-500"
                            {...field}
                            placeholder="Enter your first name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={control}
                    name="middleName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700">
                          Middle Name
                        </FormLabel>
                        <FormControl>
                          <Input
                            className="bg-white border-gray-300 focus:border-blue-500"
                            {...field}
                            placeholder="Enter your middle name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={control}
                    name="suffix"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700">Suffix</FormLabel>
                        <FormControl>
                          <Input
                            className="bg-white border-gray-300 focus:border-blue-500"
                            {...field}
                            placeholder="e.g., Jr., Sr., III"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                  <FormField
                    control={control}
                    name="gender"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700">
                          Gender *
                        </FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger className="bg-white border-gray-300">
                              <SelectValue placeholder="Select gender" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="male">Male</SelectItem>
                            <SelectItem value="female">Female</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={control}
                    name="civilStatus"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700">
                          Civil Status *
                        </FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger className="bg-white border-gray-300">
                              <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="single">Single</SelectItem>
                            <SelectItem value="married">Married</SelectItem>
                            <SelectItem value="widowed">Widowed</SelectItem>
                            <SelectItem value="separated">Separated</SelectItem>
                            <SelectItem value="others">Others</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={control}
                    name="placeOfBirth"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700">
                          Place of Birth
                        </FormLabel>
                        <FormControl>
                          <Input
                            className="bg-white border-gray-300 focus:border-blue-500"
                            placeholder="City / Municipality, Province"
                            {...field}
                            value={field.value ?? ""}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={control}
                    name="birthDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700">
                          Birth Date *
                        </FormLabel>
                        <FormControl>
                          <Input
                            className="bg-white border-gray-300 focus:border-blue-500"
                            type="date"
                            {...field}
                            value={
                              field.value
                                ? field.value.toISOString().split("T")[0]
                                : ""
                            }
                            onChange={(e) => {
                              field.onChange(
                                e.target.value
                                  ? new Date(e.target.value)
                                  : undefined,
                              );
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className=" w-full grid mt-4">
                  <FormLabel>Citizenship</FormLabel>
                  <FormField
                    control={control}
                    name="citizenship.citizenship"
                    render={({ field }) => (
                      <FormItem className="space-y-3 mt-4">
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="flex space-x-4"
                          >
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="filipino" id="filipino" />
                              <FormLabel
                                htmlFor="filipino"
                                className="font-normal cursor-pointer"
                              >
                                Filipino
                              </FormLabel>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="dual" id="dual" />
                              <FormLabel
                                htmlFor="dual"
                                className="font-normal cursor-pointer"
                              >
                                Dual Citizenship
                              </FormLabel>
                            </div>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {citizenship !== "filipino" && (
                    <>
                      <FormField
                        control={control}
                        name="citizenship.by"
                        render={({ field }) => (
                          <FormItem className=" w-auto flex items-center mt-2">
                            <FormControl>
                              <RadioGroup
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                                className="flex space-x-4"
                              >
                                <div className="flex items-center space-x-2">
                                  <RadioGroupItem
                                    value="byBirth"
                                    id="byBirth"
                                  />
                                  <FormLabel
                                    htmlFor="byBirth"
                                    className="font-normal cursor-pointer"
                                  >
                                    by Birth
                                  </FormLabel>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <RadioGroupItem
                                    value=" byNaturalization"
                                    id="byNaturalization"
                                  />
                                  <FormLabel
                                    htmlFor="dual"
                                    className="font-normal cursor-pointer"
                                  >
                                    by Naturalization
                                  </FormLabel>
                                </div>
                              </RadioGroup>
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={control}
                        name="citizenship.country"
                        render={({ field }) => (
                          <FormItem className=" mt-4">
                            <FormControl>
                              <Input
                                className=" w-full lg:w-1/4"
                                placeholder="Enter country"
                                {...field}
                              />
                            </FormControl>
                            <FormDescription>
                              If holder of dual citizenship, please indicate the
                              details.
                            </FormDescription>
                          </FormItem>
                        )}
                      />
                    </>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                  <FormField
                    control={control}
                    name="height"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700">
                          Height (m)
                        </FormLabel>
                        <FormControl>
                          <Input
                            className="bg-white border-gray-300 focus:border-blue-500"
                            type="number"
                            step="0.01"
                            {...field}
                            placeholder="Enter height"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={control}
                    name="weight"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700">
                          Weight (kg)
                        </FormLabel>
                        <FormControl>
                          <Input
                            className="bg-white border-gray-300 focus:border-blue-500"
                            type="number"
                            {...field}
                            placeholder="Enter weight"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={control}
                    name="bloodType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700">
                          Blood Type
                        </FormLabel>
                        <FormControl>
                          <Input
                            className="bg-white border-gray-300 focus:border-blue-500"
                            {...field}
                            placeholder="e.g., A+, O-"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
                  <FormField
                    control={control}
                    name="umidNo"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700">
                          UMID No.
                        </FormLabel>
                        <FormControl>
                          <Input
                            className="bg-white border-gray-300 focus:border-blue-500"
                            {...field}
                            placeholder="Enter UMID number"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={control}
                    name="pagIbigNo"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700">
                          PAG-IBIG No.
                        </FormLabel>
                        <FormControl>
                          <Input
                            className="bg-white border-gray-300 focus:border-blue-500"
                            {...field}
                            placeholder="Enter PAG-IBIG number"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={control}
                    name="philHealthNo"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700">
                          PhilHealth No.
                        </FormLabel>
                        <FormControl>
                          <Input
                            className="bg-white border-gray-300 focus:border-blue-500"
                            {...field}
                            placeholder="Enter PhilHealth number"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={control}
                    name="philSys"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700">
                          PhilSys No.
                        </FormLabel>
                        <FormControl>
                          <Input
                            className="bg-white border-gray-300 focus:border-blue-500"
                            {...field}
                            placeholder="Enter PhilSys number"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={control}
                    name="tinNo"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700">TIN No.</FormLabel>
                        <FormControl>
                          <Input
                            className="bg-white border-gray-300 focus:border-blue-500"
                            {...field}
                            placeholder="Enter TIN number"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={control}
                    name="agencyNo"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700">
                          Agency No.
                        </FormLabel>
                        <FormControl>
                          <Input
                            className="bg-white border-gray-300 focus:border-blue-500"
                            {...field}
                            placeholder="Enter agency number"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </Section>

              {/* Contact and Address */}
              <Section title="Contact Information">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <FormField
                    control={control}
                    name="telephoneNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700">
                          Telephone No.
                        </FormLabel>
                        <FormControl>
                          <Input
                            className="bg-white border-gray-300 focus:border-blue-500"
                            {...field}
                            placeholder="Telephone number"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={control}
                    name="mobileNo"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700">
                          Mobile No. *
                        </FormLabel>
                        <FormControl>
                          <Input
                            className="bg-white border-gray-300 focus:border-blue-500"
                            {...field}
                            placeholder="Mobile number"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700">
                          Email Address *
                        </FormLabel>
                        <FormControl>
                          <Input
                            className="bg-white border-gray-300 focus:border-blue-500"
                            type="email"
                            {...field}
                            placeholder="your.email@example.com"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <AddressSection
                  title="Residential Address"
                  prefix="residentialAddress"
                  control={control}
                  regionId={residentialRegionId}
                  provinceId={residentialProvinceId}
                  municipalityId={residentialMunicipalityCityId}
                />
                <AddressSection
                  title="Permanent Address"
                  prefix="permanentAddress"
                  control={control}
                  regionId={permanentRegionId}
                  provinceId={permanentProvinceId}
                  municipalityId={permanentMunicipalityCityId}
                />
              </Section>

              {/* Family Background */}
              <Section title="Family Background">
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <FormField
                      control={control}
                      name="spouseSurname"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">
                            Spouse Surname
                          </FormLabel>
                          <FormControl>
                            <Input
                              className="bg-white border-gray-300 focus:border-blue-500"
                              {...field}
                              placeholder="Spouse surname"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="spouseFirstname"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">
                            Spouse First Name
                          </FormLabel>
                          <FormControl>
                            <Input
                              className="bg-white border-gray-300 focus:border-blue-500"
                              {...field}
                              placeholder="Spouse first name"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="spouseMiddle"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">
                            Spouse Middle Name
                          </FormLabel>
                          <FormControl>
                            <Input
                              className="bg-white border-gray-300 focus:border-blue-500"
                              {...field}
                              placeholder="Spouse middle name"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="spouseSuffix"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">
                            Spouse Name Extension (Jr., Sr.)
                          </FormLabel>
                          <FormControl>
                            <Input
                              className="bg-white border-gray-300 focus:border-blue-500"
                              {...field}
                              value={field.value ?? ""}
                              placeholder="Jr., Sr., III"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="spouseOccupation"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">
                            Spouse Occupation
                          </FormLabel>
                          <FormControl>
                            <Input
                              className="bg-white border-gray-300 focus:border-blue-500"
                              {...field}
                              value={field.value ?? ""}
                              placeholder="Spouse occupation"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="spouseEmployer"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">
                            Spouse Employer / Business Name
                          </FormLabel>
                          <FormControl>
                            <Input
                              className="bg-white border-gray-300 focus:border-blue-500"
                              {...field}
                              value={field.value ?? ""}
                              placeholder="Employer or business name"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <FamilyMemberSection
                      title="Father"
                      prefix="father"
                      control={control}
                    />
                    <FamilyMemberSection
                      title="Mother's Maiden Name"
                      prefix="mother"
                      control={control}
                    />
                  </div>

                  <div className="border border-gray-200 rounded-lg p-6 bg-white">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-lg font-semibold text-gray-800">
                        Children
                      </h4>
                      <FormDescription>
                        Leave blank if not applicable
                      </FormDescription>
                    </div>

                    <div className="space-y-4">
                      {childrenFields.map((field, index) => (
                        <div
                          key={field.id}
                          className="border border-gray-200 rounded-lg p-4 bg-gray-50"
                        >
                          <div className="flex items-start justify-between mb-3">
                            <span className="font-medium text-gray-700">
                              Child {index + 1}
                            </span>
                            <Button
                              type="button"
                              variant="destructive"
                              size="sm"
                              onClick={() => removeChild(index)}
                            >
                              <Trash className="h-4 w-4" />
                            </Button>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                              control={control}
                              name={`children.${index}.fullname`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="text-gray-700">
                                    Full Name
                                  </FormLabel>
                                  <FormControl>
                                    <Input
                                      {...field}
                                      placeholder="Child's full name"
                                      className="bg-white"
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={control}
                              name={`children.${index}.dateOfBirth`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="text-gray-700">
                                    Date of Birth
                                  </FormLabel>
                                  <FormControl>
                                    <Input
                                      className="bg-white"
                                      type="date"
                                      {...field}
                                      value={
                                        field.value
                                          ? field.value
                                              .toISOString()
                                              .split("T")[0]
                                          : ""
                                      }
                                      onChange={(e) => {
                                        field.onChange(
                                          e.target.value
                                            ? new Date(e.target.value)
                                            : undefined,
                                        );
                                      }}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      className="w-full mt-4"
                      onClick={handleAddChild}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Child
                    </Button>
                  </div>
                </div>
              </Section>

              {/* Educational Background */}
              <Section title="Educational Background">
                <FormDescription className="mb-6">
                  Please provide your educational history. Leave blank if not
                  applicable.
                </FormDescription>

                {/* Elementary */}
                <div className="border border-gray-200 rounded-lg p-6 bg-white mb-6">
                  <h4 className="text-lg font-semibold text-gray-800 mb-4">
                    Elementary
                  </h4>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <FormField
                      control={control}
                      name="elementary.name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">
                            School Name
                          </FormLabel>
                          <FormControl>
                            <Input
                              className="bg-white border-gray-300 focus:border-blue-500"
                              placeholder="Enter school name"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="elementary.course"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">
                            Course and Major
                          </FormLabel>
                          <FormControl>
                            <Input
                              className="bg-white border-gray-300 focus:border-blue-500"
                              placeholder="Enter course and major"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="elementary.from"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">From</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              className="bg-white border-gray-300 focus:border-blue-500"
                              placeholder="Enter start year"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="elementary.to"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">To</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              className="bg-white border-gray-300 focus:border-blue-500"
                              placeholder="Enter end year"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="elementary.highestAttained"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">
                            Highest Attained
                          </FormLabel>
                          <FormControl>
                            <Input
                              className="bg-white border-gray-300 focus:border-blue-500"
                              placeholder="Enter highest level attained"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="elementary.yearGraduate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">
                            Year Graduated
                          </FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              className="bg-white border-gray-300 focus:border-blue-500"
                              placeholder="Enter graduation year"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="elementary.records"
                      render={({ field }) => (
                        <FormItem className="lg:col-span-2">
                          <FormLabel className="text-gray-700">
                            Records
                          </FormLabel>
                          <FormControl>
                            <Textarea
                              className="bg-white border-gray-300 focus:border-blue-500 min-h-[80px]"
                              placeholder="Enter academic records"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {/* Secondary */}
                <div className="border border-gray-200 rounded-lg p-6 bg-white mb-6">
                  <h4 className="text-lg font-semibold text-gray-800 mb-4">
                    Secondary
                  </h4>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <FormField
                      control={control}
                      name="secondary.name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">
                            School Name
                          </FormLabel>
                          <FormControl>
                            <Input
                              className="bg-white border-gray-300 focus:border-blue-500"
                              placeholder="Enter school name"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="secondary.course"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">
                            Course and Major
                          </FormLabel>
                          <FormControl>
                            <Input
                              className="bg-white border-gray-300 focus:border-blue-500"
                              placeholder="Enter course and major"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="secondary.from"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">From</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              className="bg-white border-gray-300 focus:border-blue-500"
                              placeholder="Enter start year"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="secondary.to"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">To</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              className="bg-white border-gray-300 focus:border-blue-500"
                              placeholder="Enter end year"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="secondary.highestAttained"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">
                            Highest Attained
                          </FormLabel>
                          <FormControl>
                            <Input
                              className="bg-white border-gray-300 focus:border-blue-500"
                              placeholder="Enter highest level attained"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="secondary.yearGraduate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">
                            Year Graduated
                          </FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              className="bg-white border-gray-300 focus:border-blue-500"
                              placeholder="Enter graduation year"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="secondary.records"
                      render={({ field }) => (
                        <FormItem className="lg:col-span-2">
                          <FormLabel className="text-gray-700">
                            Records
                          </FormLabel>
                          <FormControl>
                            <Textarea
                              className="bg-white border-gray-300 focus:border-blue-500 min-h-[80px]"
                              placeholder="Enter academic records"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {/* Vocational */}
                <div className="border border-gray-200 rounded-lg p-6 bg-white mb-6">
                  <h4 className="text-lg font-semibold text-gray-800 mb-4">
                    Vocational
                  </h4>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <FormField
                      control={control}
                      name="vocational.name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">
                            School Name
                          </FormLabel>
                          <FormControl>
                            <Input
                              className="bg-white border-gray-300 focus:border-blue-500"
                              placeholder="Enter school name"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="vocational.course"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">
                            Course and Major
                          </FormLabel>
                          <FormControl>
                            <Input
                              className="bg-white border-gray-300 focus:border-blue-500"
                              placeholder="Enter course and major"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="vocational.from"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">From</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              className="bg-white border-gray-300 focus:border-blue-500"
                              placeholder="Enter start year"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="vocational.to"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">To</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              className="bg-white border-gray-300 focus:border-blue-500"
                              placeholder="Enter end year"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="vocational.highestAttained"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">
                            Highest Attained
                          </FormLabel>
                          <FormControl>
                            <Input
                              className="bg-white border-gray-300 focus:border-blue-500"
                              placeholder="Enter highest level attained"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="vocational.yearGraduate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">
                            Year Graduated
                          </FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              className="bg-white border-gray-300 focus:border-blue-500"
                              placeholder="Enter graduation year"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="vocational.records"
                      render={({ field }) => (
                        <FormItem className="lg:col-span-2">
                          <FormLabel className="text-gray-700">
                            Records
                          </FormLabel>
                          <FormControl>
                            <Textarea
                              className="bg-white border-gray-300 focus:border-blue-500 min-h-[80px]"
                              placeholder="Enter academic records"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {/* College */}
                <div className="border border-gray-200 rounded-lg p-6 bg-white mb-6">
                  <h4 className="text-lg font-semibold text-gray-800 mb-4">
                    College
                  </h4>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <FormField
                      control={control}
                      name="college.name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">
                            School Name
                          </FormLabel>
                          <FormControl>
                            <Input
                              className="bg-white border-gray-300 focus:border-blue-500"
                              placeholder="Enter school name"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="college.course"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">
                            Course and Major
                          </FormLabel>
                          <FormControl>
                            <Input
                              className="bg-white border-gray-300 focus:border-blue-500"
                              placeholder="Enter course and major"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="college.from"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">From</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              className="bg-white border-gray-300 focus:border-blue-500"
                              placeholder="Enter start date"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="college.to"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">To</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              className="bg-white border-gray-300 focus:border-blue-500"
                              placeholder="Enter end date"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="college.highestAttained"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">
                            Highest Attained
                          </FormLabel>
                          <FormControl>
                            <Input
                              className="bg-white border-gray-300 focus:border-blue-500"
                              placeholder="Enter highest level attained"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="college.yearGraduate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">
                            Year Graduated
                          </FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              className="bg-white border-gray-300 focus:border-blue-500"
                              placeholder="Enter graduation year"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="college.records"
                      render={({ field }) => (
                        <FormItem className="lg:col-span-2">
                          <FormLabel className="text-gray-700">
                            Records
                          </FormLabel>
                          <FormControl>
                            <Textarea
                              className="bg-white border-gray-300 focus:border-blue-500 min-h-[80px]"
                              placeholder="Enter academic records"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {/* Graduate Studies */}
                <div className="border border-gray-200 rounded-lg p-6 bg-white">
                  <h4 className="text-lg font-semibold text-gray-800 mb-4">
                    Graduate Studies
                  </h4>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <FormField
                      control={control}
                      name="graduateCollege.name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">
                            School Name
                          </FormLabel>
                          <FormControl>
                            <Input
                              className="bg-white border-gray-300 focus:border-blue-500"
                              placeholder="Enter school name"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="graduateCollege.course"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">
                            Course and Major
                          </FormLabel>
                          <FormControl>
                            <Input
                              className="bg-white border-gray-300 focus:border-blue-500"
                              placeholder="Enter course and major"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="graduateCollege.from"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">From</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              className="bg-white border-gray-300 focus:border-blue-500"
                              placeholder="Enter start date"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="graduateCollege.to"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">To</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              className="bg-white border-gray-300 focus:border-blue-500"
                              placeholder="Enter end date"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="graduateCollege.highestAttained"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">
                            Highest Attained
                          </FormLabel>
                          <FormControl>
                            <Input
                              className="bg-white border-gray-300 focus:border-blue-500"
                              placeholder="Enter highest level attained"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="graduateCollege.yearGraduate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700">
                            Year Graduated
                          </FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              className="bg-white border-gray-300 focus:border-blue-500"
                              placeholder="Enter graduation year"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="graduateCollege.records"
                      render={({ field }) => (
                        <FormItem className="lg:col-span-2">
                          <FormLabel className="text-gray-700">
                            Records
                          </FormLabel>
                          <FormControl>
                            <Textarea
                              className="bg-white border-gray-300 focus:border-blue-500 min-h-[80px]"
                              placeholder="Enter academic records"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </Section>
              {/* Work Experience */}
              <Section title="Work Experience">
                <FormDescription className="mb-6">
                  Include all relevant work experience. Leave blank if not
                  applicable.
                </FormDescription>

                <div className="space-y-6">
                  {workExperienceFields.map((field, index) => (
                    <div
                      key={field.id}
                      className="border border-gray-200 rounded-lg p-6 bg-white"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-lg font-semibold text-gray-800">
                          Experience {index + 1}
                        </h4>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => removeWork(index)}
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={control}
                          name={`experience.${index}.department`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-gray-700">
                                Company/Department *
                              </FormLabel>
                              <FormControl>
                                <Input
                                  {...field}
                                  placeholder="Company or department name"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={control}
                          name={`experience.${index}.position`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-gray-700">
                                Position *
                              </FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="Your position" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={control}
                          name={`experience.${index}.from`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-gray-700">
                                From *
                              </FormLabel>
                              <FormControl>
                                <Input
                                  {...field}
                                  placeholder="Start "
                                  type="date"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={control}
                          name={`experience.${index}.to`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-gray-700">
                                To *
                              </FormLabel>
                              <FormControl>
                                <Input
                                  {...field}
                                  placeholder="End date"
                                  type="date"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full mt-4"
                  onClick={handleAddWorkExperience}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Work Experience
                </Button>
              </Section>

              {/* Eligibilities */}
              <Section title="Eligibilities">
                <FormDescription className="mb-6">
                  Include all relevant eligibilities (CES/CSEE/CAREER SERVICE/RE
                  1080, etc.). Leave blank if not applicable.
                </FormDescription>

                <div className="space-y-6">
                  {eligibilityFields.map((field, index) => (
                    <div
                      key={field.id}
                      className="border border-gray-200 rounded-lg p-6 bg-white"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-lg font-semibold text-gray-800">
                          Eligibility {index + 1}
                        </h4>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => removeEligibility(index)}
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={control}
                          name={`civiService.${index}.title`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-gray-700">
                                Eligibility Title *
                              </FormLabel>
                              <FormControl>
                                <Input
                                  {...field}
                                  placeholder="Eligibility name"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={control}
                          name={`civiService.${index}.rating`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-gray-700">
                                Rating
                              </FormLabel>
                              <FormControl>
                                <Input
                                  {...field}
                                  placeholder="Rating if applicable"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={control}
                          name={`civiService.${index}.dateExami`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-gray-700">
                                Examination Date
                              </FormLabel>
                              <FormControl>
                                <Input type="date" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={control}
                          name={`civiService.${index}.placeOfExam`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-gray-700">
                                Place of Examination
                              </FormLabel>
                              <FormControl>
                                <Input
                                  {...field}
                                  placeholder="Examination location"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full mt-4"
                  onClick={handleAddEligibility}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Eligibility
                </Button>
              </Section>

              {/* VI. Voluntary Work */}
              <Section title="Voluntary Work">
                <FormDescription className="mb-6">
                  Involvement in civic / non-government / people / voluntary
                  organizations. Leave blank if not applicable.
                </FormDescription>
                <div className="space-y-6">
                  {voluntaryFields.map((field, index) => (
                    <div
                      key={field.id}
                      className="border border-gray-200 rounded-lg p-6 bg-white"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-lg font-semibold text-gray-800">
                          Organization {index + 1}
                        </h4>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => removeVoluntary(index)}
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={control}
                          name={`voluntaryWork.${index}.organization`}
                          render={({ field }) => (
                            <FormItem className="md:col-span-2">
                              <FormLabel className="text-gray-700">
                                Name &amp; Address of Organization
                              </FormLabel>
                              <FormControl>
                                <Input
                                  {...field}
                                  placeholder="Organization name and address"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={control}
                          name={`voluntaryWork.${index}.from`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-gray-700">From</FormLabel>
                              <FormControl>
                                <Input type="date" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={control}
                          name={`voluntaryWork.${index}.to`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-gray-700">To</FormLabel>
                              <FormControl>
                                <Input type="date" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={control}
                          name={`voluntaryWork.${index}.hours`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-gray-700">
                                Number of Hours
                              </FormLabel>
                              <FormControl>
                                <Input type="number" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={control}
                          name={`voluntaryWork.${index}.position`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-gray-700">
                                Position / Nature of Work
                              </FormLabel>
                              <FormControl>
                                <Input {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full mt-4"
                  onClick={() =>
                    appendVoluntary({
                      id: `${voluntaryId}-${voluntaryFields.length}`,
                      organization: "",
                      from: "",
                      to: "",
                      hours: "",
                      position: "",
                    })
                  }
                >
                  <Plus className="h-4 w-4 mr-2" /> Add Voluntary Work
                </Button>
              </Section>

              {/* VII. Learning & Development / Trainings */}
              <Section title="Learning & Development (Trainings)">
                <FormDescription className="mb-6">
                  Training programs and L&amp;D interventions attended. Leave
                  blank if not applicable.
                </FormDescription>
                <div className="space-y-6">
                  {trainingFields.map((field, index) => (
                    <div
                      key={field.id}
                      className="border border-gray-200 rounded-lg p-6 bg-white"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-lg font-semibold text-gray-800">
                          Training {index + 1}
                        </h4>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => removeTraining(index)}
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={control}
                          name={`learningDev.${index}.title`}
                          render={({ field }) => (
                            <FormItem className="md:col-span-2">
                              <FormLabel className="text-gray-700">
                                Title of Training Program
                              </FormLabel>
                              <FormControl>
                                <Input {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={control}
                          name={`learningDev.${index}.from`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-gray-700">From</FormLabel>
                              <FormControl>
                                <Input type="date" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={control}
                          name={`learningDev.${index}.to`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-gray-700">To</FormLabel>
                              <FormControl>
                                <Input type="date" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={control}
                          name={`learningDev.${index}.hours`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-gray-700">
                                Number of Hours
                              </FormLabel>
                              <FormControl>
                                <Input type="number" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={control}
                          name={`learningDev.${index}.type`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-gray-700">
                                Type (Managerial/Supervisory/Technical/etc.)
                              </FormLabel>
                              <FormControl>
                                <Input {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={control}
                          name={`learningDev.${index}.conductedBy`}
                          render={({ field }) => (
                            <FormItem className="md:col-span-2">
                              <FormLabel className="text-gray-700">
                                Conducted / Sponsored By
                              </FormLabel>
                              <FormControl>
                                <Input {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full mt-4"
                  onClick={() =>
                    appendTraining({
                      id: `${trainingId}-${trainingFields.length}`,
                      title: "",
                      from: "",
                      to: "",
                      hours: "",
                      type: "",
                      conductedBy: "",
                    })
                  }
                >
                  <Plus className="h-4 w-4 mr-2" /> Add Training
                </Button>
              </Section>

              {/* VIII. Other Information */}
              <Section title="Other Information">
                <div className="grid grid-cols-1 gap-6">
                  <FormField
                    control={control}
                    name="otherInfo.specialSkills"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700">
                          Special Skills &amp; Hobbies
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            className="min-h-[80px]"
                            placeholder="List your special skills and hobbies"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={control}
                    name="otherInfo.distinctions"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700">
                          Non-Academic Distinctions / Recognition
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            className="min-h-[80px]"
                            placeholder="List non-academic distinctions and recognitions"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={control}
                    name="otherInfo.memberships"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700">
                          Membership in Association / Organization
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            className="min-h-[80px]"
                            placeholder="List memberships in associations/organizations"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </Section>

              {/* References */}
              <Section title="References">
                <FormDescription className="mb-6">
                  Persons not related by consanguinity or affinity to you.
                </FormDescription>
                <div className="space-y-6">
                  {referenceFields.map((field, index) => (
                    <div
                      key={field.id}
                      className="border border-gray-200 rounded-lg p-6 bg-white"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-lg font-semibold text-gray-800">
                          Reference {index + 1}
                        </h4>
                        {referenceFields.length > 1 && (
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={() => removeReference(index)}
                          >
                            <Trash className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <FormField
                          control={control}
                          name={`references.${index}.name`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-gray-700">Name</FormLabel>
                              <FormControl>
                                <Input {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={control}
                          name={`references.${index}.residentialAddress`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-gray-700">
                                Office / Residential Address
                              </FormLabel>
                              <FormControl>
                                <Input {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={control}
                          name={`references.${index}.contact`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-gray-700">
                                Contact No. and/or Email
                              </FormLabel>
                              <FormControl>
                                <Input {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full mt-4"
                  onClick={() =>
                    appendReference({
                      name: "",
                      residentialAddress: "",
                      contact: "",
                    })
                  }
                >
                  <Plus className="h-4 w-4 mr-2" /> Add Reference
                </Button>
              </Section>

              {/* Government-Issued ID */}
              <Section title="Government-Issued ID">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={control}
                    name="govId.type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700">
                          Government Issued ID (Passport, GSIS, SSS, PRC,
                          Driver's License, etc.)
                        </FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={control}
                    name="govId.number"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700">
                          ID / License / Passport No.
                        </FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={control}
                    name="govId.dateIssuance"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700">
                          Date of Issuance
                        </FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={control}
                    name="govId.placeIssuance"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700">
                          Place of Issuance
                        </FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </Section>

              {/* Page 4 — Disclosure Questionnaire */}
              <Section title="Disclosure Questionnaire">
                <FormDescription className="mb-6">
                  Tick the box if your answer is YES, then provide the details.
                </FormDescription>
                <div className="space-y-4">
                  <div className="border border-gray-200 rounded-lg p-4 bg-white space-y-3">
                    <p className="text-sm text-gray-700">
                      34. Are you related by consanguinity or affinity to the
                      appointing or recommending authority, or to the chief of
                      bureau/office or to the person who has immediate
                      supervision over you in the office where you will be
                      appointed?
                    </p>
                    <FormField
                      control={control}
                      name="disclosures.relatedThirdDegree"
                      render={({ field }) => (
                        <FormItem className="flex items-center gap-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={!!field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <FormLabel className="text-sm font-normal text-gray-700">
                            a. within the third degree
                          </FormLabel>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={control}
                      name="disclosures.relatedFourthDegree"
                      render={({ field }) => (
                        <FormItem className="flex items-center gap-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={!!field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <FormLabel className="text-sm font-normal text-gray-700">
                            b. within the fourth degree (for LGU career
                            employees)
                          </FormLabel>
                        </FormItem>
                      )}
                    />
                    {(watch("disclosures.relatedThirdDegree") ||
                      watch("disclosures.relatedFourthDegree")) && (
                      <FormField
                        control={control}
                        name="disclosures.relatedDetails"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Input
                                placeholder="If YES, give details"
                                {...field}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    )}
                  </div>

                  {discItem(
                    "guiltyAdmin",
                    "35a. Have you ever been found guilty of any administrative offense?",
                    "guiltyAdminDetails",
                  )}

                  {/* 35b — criminal charge with extra date/status */}
                  <div className="border border-gray-200 rounded-lg p-4 bg-white space-y-3">
                    <FormField
                      control={control}
                      name="disclosures.criminallyCharged"
                      render={({ field }) => (
                        <FormItem className="flex items-start gap-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={!!field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <FormLabel className="text-sm font-normal leading-snug text-gray-700">
                            35b. Have you been criminally charged before any
                            court?
                          </FormLabel>
                        </FormItem>
                      )}
                    />
                    {watch("disclosures.criminallyCharged") && (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <FormField
                          control={control}
                          name="disclosures.criminalDetails"
                          render={({ field }) => (
                            <FormItem className="md:col-span-3">
                              <FormControl>
                                <Input placeholder="Details" {...field} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={control}
                          name="disclosures.criminalDateFiled"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs text-gray-600">
                                Date Filed
                              </FormLabel>
                              <FormControl>
                                <Input type="date" {...field} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={control}
                          name="disclosures.criminalStatus"
                          render={({ field }) => (
                            <FormItem className="md:col-span-2">
                              <FormLabel className="text-xs text-gray-600">
                                Status of Case/s
                              </FormLabel>
                              <FormControl>
                                <Input {...field} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </div>
                    )}
                  </div>

                  {discItem(
                    "convicted",
                    "36. Have you ever been convicted of any crime or violation of any law, decree, ordinance or regulation by any court or tribunal?",
                    "convictedDetails",
                  )}
                  {discItem(
                    "separatedFromService",
                    "37. Have you ever been separated from the service in any of the following modes: resignation, retirement, dropped from the rolls, dismissal, termination, end of term, finished contract or phased out (abolition) in the public or private sector?",
                    "separatedDetails",
                  )}
                  {discItem(
                    "candidateLastYear",
                    "38a. Have you ever been a candidate in a national or local election held within the last year (except Barangay election)?",
                    "candidateDetails",
                  )}
                  {discItem(
                    "resignedToCampaign",
                    "38b. Have you resigned from the government service during the three (3)-month period before the last election to promote/actively campaign for a national or local candidate?",
                    "resignedDetails",
                  )}
                  {discItem(
                    "immigrant",
                    "39. Have you acquired the status of an immigrant or permanent resident of another country?",
                    "immigrantDetails",
                    "If YES, give details (country)",
                  )}
                  {discItem(
                    "indigenousMember",
                    "40a. Are you a member of any indigenous group?",
                    "indigenousDetails",
                    "If YES, please specify",
                  )}

                  {/* 40b — PWD (ID instead of details) */}
                  <div className="border border-gray-200 rounded-lg p-4 bg-white space-y-3">
                    <FormField
                      control={control}
                      name="disclosures.pwd"
                      render={({ field }) => (
                        <FormItem className="flex items-start gap-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={!!field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <FormLabel className="text-sm font-normal leading-snug text-gray-700">
                            40b. Are you a person with disability?
                          </FormLabel>
                        </FormItem>
                      )}
                    />
                    {watch("disclosures.pwd") && (
                      <FormField
                        control={control}
                        name="disclosures.pwdId"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Input placeholder="If YES, ID No." {...field} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    )}
                  </div>

                  {/* 40c — Solo parent (ID instead of details) */}
                  <div className="border border-gray-200 rounded-lg p-4 bg-white space-y-3">
                    <FormField
                      control={control}
                      name="disclosures.soloParent"
                      render={({ field }) => (
                        <FormItem className="flex items-start gap-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={!!field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <FormLabel className="text-sm font-normal leading-snug text-gray-700">
                            40c. Are you a solo parent?
                          </FormLabel>
                        </FormItem>
                      )}
                    />
                    {watch("disclosures.soloParent") && (
                      <FormField
                        control={control}
                        name="disclosures.soloParentId"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Input placeholder="If YES, ID No." {...field} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    )}
                  </div>
                </div>
              </Section>

              {/* Tags */}
              <Section title="Skills & Qualifications">
                <FormDescription className="mb-6">
                  Add relevant tags to improve your application's
                  discoverability and help HR match your skills with
                  organizational needs.
                </FormDescription>

                <div className="space-y-6">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setOnOpen(1)}
                    className="w-full md:w-auto"
                  >
                    <Tags className="h-4 w-4 mr-2" />
                    Select Tags
                  </Button>

                  {tagFields.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                      {tagFields.map((item, index) => (
                        <ApplicantTaggedItem
                          key={item.id}
                          no={index}
                          item={item}
                          handleRemoveTag={removeTag}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center bg-gray-50">
                      <Tags className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-600 font-medium">
                        No tags selected
                      </p>
                      <p className="text-gray-500 text-sm mt-1">
                        Click "Select Tags" to add relevant skills and
                        qualifications
                      </p>
                    </div>
                  )}
                </div>
              </Section>

              {/* Attach Picture */}
              {/* Profile Picture Section */}
              <Section title="Profile Picture">
                <FormDescription className="mb-4">
                  Upload a recent photo of yourself. This will be used for
                  identification purposes.
                </FormDescription>

                <div className="flex flex-col items-center space-y-4">
                  {/* Profile Picture Preview */}
                  <div className="w-32 h-32 border-2 border-dashed border-gray-300 rounded-full overflow-hidden bg-gray-50">
                    {watch("profilePicture") ? (
                      <img
                        src={URL.createObjectURL(watch("profilePicture")!)}
                        alt="Profile preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <svg
                          className="w-8 h-8 text-gray-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                          />
                        </svg>
                      </div>
                    )}
                  </div>

                  {/* Upload Button */}
                  <div className="text-center">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        document
                          .getElementById("profile-picture-upload")
                          ?.click()
                      }
                    >
                      <svg
                        className="w-4 h-4 mr-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                      {watch("profilePicture")
                        ? "Change Picture"
                        : "Upload Picture"}
                    </Button>

                    {watch("profilePicture") && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="ml-2 text-red-600 hover:text-red-800"
                        onClick={() => setValue("profilePicture", undefined)}
                      >
                        Remove
                      </Button>
                    )}

                    <input
                      id="profile-picture-upload"
                      type="file"
                      className="hidden"
                      accept=".jpg,.jpeg,.png"
                      onChange={(e) => handleProfilePictureUpload(e)}
                    />
                  </div>

                  {/* File Requirements */}
                  <p className="text-sm text-gray-500 text-center">
                    JPG or PNG, max 5MB
                  </p>
                </div>
              </Section>
              {/* Attach Relevant Files */}
              <Section title="Attach Relevant Files">
                <FormDescription className="mb-6">
                  Upload required documents and supporting files. Maximum file
                  size: 10MB per file. Accepted formats: PDF, JPG, PNG, DOC,
                  DOCX.
                </FormDescription>
                <FormDescription>
                  Please name the files appropriately (e.g.,
                  "Resume_JohnDoe.pdf", "Certificate_TrainingName.jpg") to help
                  us identify them easily.
                </FormDescription>

                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 bg-gray-50 hover:bg-gray-100 transition-colors">
                  {/* File Drop Zone */}
                  <div className="text-center">
                    <div className="mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                      <svg
                        className="w-6 h-6 text-blue-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                        />
                      </svg>
                    </div>
                    <h4 className="text-lg font-semibold text-gray-700 mb-2">
                      Upload Files
                    </h4>
                    <p className="text-gray-500 mb-4">
                      Drag and drop files here or click to browse
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      className="bg-white border-blue-300 text-blue-600 hover:bg-blue-50"
                      onClick={() =>
                        document.getElementById("file-upload")?.click()
                      }
                      disabled={Object.values(uploadingFiles).some(
                        (status) => status,
                      )}
                    >
                      <svg
                        className="w-4 h-4 mr-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                        />
                      </svg>
                      {Object.values(uploadingFiles).some((status) => status)
                        ? "Uploading..."
                        : "Select Files"}
                    </Button>
                    <input
                      id="file-upload"
                      type="file"
                      multiple
                      className="hidden"
                      onChange={handleFileUpload}
                      accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                    />
                  </div>
                </div>

                {/* Uploaded Files List */}
                <div className="mt-6">
                  <h4 className="text-lg font-semibold text-gray-800 mb-4">
                    Attached Files
                  </h4>

                  {assets.fields.length > 0 ? (
                    <div className="space-y-3">
                      {assets.fields.map((field, index) => (
                        <div
                          key={field.id}
                          className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                          <div className="flex items-center space-x-3 flex-1 min-w-0">
                            {/* File Icon */}
                            <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                              {field.file?.type?.includes("image") ? (
                                <svg
                                  className="w-5 h-5 text-blue-600"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                                  />
                                </svg>
                              ) : field.file?.type === "application/pdf" ? (
                                <svg
                                  className="w-5 h-5 text-red-600"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                  />
                                </svg>
                              ) : (
                                <svg
                                  className="w-5 h-5 text-blue-600"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                  />
                                </svg>
                              )}
                            </div>

                            {/* File Info */}
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900 truncate">
                                {field.title ||
                                  field.file?.name ||
                                  `File ${index + 1}`}
                              </p>
                              <div className="flex items-center space-x-2 text-xs text-gray-500">
                                <span>
                                  {field.file
                                    ? fileSizeConverter(field.file.size)
                                    : "Unknown size"}
                                </span>
                                <span>•</span>
                                <span>
                                  {field.file?.type
                                    ?.split("/")[1]
                                    ?.toUpperCase() || "FILE"}
                                </span>
                              </div>
                            </div>

                            {/* Upload Status */}
                            {field.file?.name &&
                              uploadingFiles[field.file.name] && (
                                <div className="flex items-center space-x-2">
                                  <div className="w-4 h-4 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                                  <span className="text-xs text-blue-600">
                                    Uploading...
                                  </span>
                                </div>
                              )}
                          </div>

                          {/* Actions */}
                          <div className="flex items-center space-x-2 ml-4">
                            {/* Preview Button */}
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="text-blue-600 hover:text-blue-800 hover:bg-blue-50"
                              onClick={() => handlePreviewFile(field)}
                            >
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                />
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                />
                              </svg>
                            </Button>

                            {/* Download Button */}
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="text-green-600 hover:text-green-800 hover:bg-green-50"
                              onClick={() => handleDownloadFile(field)}
                            >
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                                />
                              </svg>
                            </Button>

                            {/* Remove Button */}
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="text-red-600 hover:text-red-800 hover:bg-red-50"
                              onClick={() => handleRemoveFile(index)}
                            >
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                />
                              </svg>
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    /* Empty State */
                    <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
                      <svg
                        className="mx-auto w-12 h-12 text-gray-400 mb-3"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"
                        />
                      </svg>
                      <p className="text-gray-500">No files attached yet</p>
                      <p className="text-sm text-gray-400 mt-1">
                        Upload your documents to get started
                      </p>
                    </div>
                  )}

                  {/* File Requirements */}
                  <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <h5 className="text-sm font-semibold text-blue-800 mb-2">
                      Documents you can attach
                    </h5>
                    <ul className="text-sm text-blue-700 space-y-1">
                      <li className="flex items-center">
                        <svg
                          className="w-4 h-4 mr-2"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                        Resume/CV (PDF, DOC, DOCX)
                      </li>
                      <li className="flex items-center">
                        <svg
                          className="w-4 h-4 mr-2"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                        Valid ID (JPG, PNG, PDF)
                      </li>
                      <li className="flex items-center">
                        <svg
                          className="w-4 h-4 mr-2"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                        Transcript of Records (PDF)
                      </li>
                      <li className="flex items-center">
                        <svg
                          className="w-4 h-4 mr-2"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                        Diploma/Certificates (PDF, JPG, PNG)
                      </li>
                      <li className="flex items-center">
                        <svg
                          className="w-4 h-4 mr-2"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                        Cover letter
                      </li>
                    </ul>
                  </div>
                </div>
              </Section>

              {/* Form Actions */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex flex-col sm:flex-row justify-end gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => resetField("telephoneNumber")}
                    className="w-full sm:w-auto"
                  >
                    Clear Form
                  </Button>
                  <Button
                    type="button"
                    onClick={() => setOnOpen(2)}
                    className="w-full sm:w-auto"
                    size="lg"
                  >
                    <Send className="h-4 w-4 mr-2" />
                    Submit Application
                  </Button>
                </div>
              </div>
            </form>
          </Form>
        </div>
      </TooltipProvider>

      {/* Modals */}
      <Modal
        title="Select Tags"
        children={
          <ApplicantTagsSelect
            handleCheckTags={handleCheckTags}
            handleAddTags={handleAddTag}
          />
        }
        onOpen={onOpen === 1}
        className="min-w-[90%] lg:min-w-4xl max-h-[90vh]"
        setOnOpen={() => setOnOpen(0)}
        cancelTitle="Close"
      />
      <Modal
        className="max-w-md"
        title="Submit Application"
        children={
          <div className="space-y-4">
            <p className="text-gray-700">
              Are you sure you want to submit your application?
            </p>
            <p className="text-sm text-gray-600">
              Please review all information carefully before submitting. You
              won't be able to make changes after submission.
            </p>

            {/* Data Security Message */}
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-start gap-2">
                <svg
                  className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
                <p className="text-xs text-blue-700">
                  <strong>Your data is secure:</strong> All information you've
                  provided will be encrypted and stored safely in accordance
                  with data protection regulations.
                </p>
              </div>
            </div>
          </div>
        }
        onOpen={onOpen === 2}
        setOnOpen={() => setOnOpen(0)}
        cancelTitle="Review Again"
        onFunction={handleSubmit(onSubmit)}
        footer={true}
        loading={isSubmitting}
      />

      <Modal
        title={
          <div className="flex items-center gap-2">
            <svg
              className="w-5 h-5 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            Application Submitted Successfully!
          </div>
        }
        children={
          <div className="space-y-4 text-center">
            {/* Success Icon */}
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <svg
                className="w-8 h-8 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>

            {/* Message */}
            <div className="space-y-3">
              <p className="text-gray-700 leading-relaxed">
                You can track your application progress using the link below or
                check your email for updates.
              </p>
              <p className="text-gray-600 font-medium">
                Thank you for your application!
              </p>
            </div>

            {/* Application Link */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm font-medium text-blue-800 mb-2">
                Your Application Link:
              </p>
              <div className="flex items-center justify-between bg-white border border-blue-300 rounded px-3 py-2">
                <code className="text-sm text-blue-600 truncate">
                  {`${window.location.origin}/public/application/${submittedId}`}
                </code>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-blue-600 hover:text-blue-800 hover:bg-blue-100"
                  onClick={async () => {
                    const link = `${window.location.origin}/public/application/${submittedId}`;
                    try {
                      await navigator.clipboard.writeText(link);
                      toast.success("Link copied to clipboard!");
                    } catch {
                      toast.error("Couldn't copy — please copy it manually.");
                    }
                  }}
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                    />
                  </svg>
                </Button>
              </div>
            </div>

            {/* Additional Info */}
            <div className="text-xs text-gray-500">
              We've also sent a confirmation email with these details.
            </div>
          </div>
        }
        onOpen={onOpen === 3}
        className="max-w-md"
        cancelTitle="Close"
        setOnOpen={() => {
          setOnOpen(0);
          nav(-1);
        }}
      />
    </div>
  );
};

// Helper Components
const Section = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-2 border-b border-gray-200">
      {title}
    </h2>
    {children}
  </div>
);

const AddressSection = ({
  title,
  prefix,
  control,
  regionId,
  provinceId,
  municipalityId,
}: {
  title: string;
  prefix: string;
  control: any;
  regionId: string;
  provinceId: string;
  municipalityId: string;
}) => (
  <div className="mt-6">
    <h4 className="text-lg font-semibold text-gray-800 mb-4">{title}</h4>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <FormField
        control={control}
        name={`${prefix}.blockno`}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-gray-700">House/Block/Lot No.</FormLabel>
            <FormControl>
              <Input
                className="bg-white border-gray-300 focus:border-blue-500"
                {...field}
                placeholder="House/block/lot number"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name={`${prefix}.street`}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-gray-700">Street</FormLabel>
            <FormControl>
              <Input
                className="bg-white border-gray-300 focus:border-blue-500"
                {...field}
                placeholder="Street name"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name={`${prefix}.subVillage`}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-gray-700">Subdivision/Village</FormLabel>
            <FormControl>
              <Input
                className="bg-white border-gray-300 focus:border-blue-500"
                {...field}
                placeholder="Subdivision or village"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name={`${prefix}.regionCode`}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-gray-700">Region *</FormLabel>
            <FormControl>
              <PublicRegionSelect
                onChange={field.onChange}
                value={field.value}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name={`${prefix}.province`}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-gray-700">Province *</FormLabel>
            <FormControl>
              <PublicProvinceSelect
                onChange={field.onChange}
                regionId={regionId}
                value={field.value}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name={`${prefix}.cityMunicipality`}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-gray-700">City/Municipality *</FormLabel>
            <FormControl>
              <PublicMunicipalSelect
                provinceId={provinceId}
                onChange={field.onChange}
                value={field.value}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name={`${prefix}.barangay`}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-gray-700">Barangay *</FormLabel>
            <FormControl>
              <PublicBarangaySelect
                municipalityId={municipalityId}
                onChange={field.onChange}
                value={field.value}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name={`${prefix}.zipCode`}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-gray-700">Zip Code *</FormLabel>
            <FormControl>
              <Input
                className="bg-white border-gray-300 focus:border-blue-500"
                {...field}
                placeholder="Zip code"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  </div>
);

const FamilyMemberSection = ({
  title,
  prefix,
  control,
}: {
  title: string;
  prefix: string;
  control: any;
}) => (
  <div>
    <h4 className="text-lg font-semibold text-gray-800 mb-4">{title}</h4>
    <div className="space-y-4">
      <FormField
        control={control}
        name={`${prefix}.surname`}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-gray-700">Surname *</FormLabel>
            <FormControl>
              <Input
                className="bg-white border-gray-300 focus:border-blue-500"
                {...field}
                placeholder={`${title}'s surname`}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name={`${prefix}.firstname`}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-gray-700">First Name *</FormLabel>
            <FormControl>
              <Input
                className="bg-white border-gray-300 focus:border-blue-500"
                {...field}
                placeholder={`${title}'s first name`}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name={`${prefix}.middle`}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-gray-700">Middle Name</FormLabel>
            <FormControl>
              <Input
                className="bg-white border-gray-300 focus:border-blue-500"
                {...field}
                placeholder={`${title}'s middle name`}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name={`${prefix}.suffix`}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-gray-700">Suffix</FormLabel>
            <FormControl>
              <Input
                className="bg-white border-gray-300 focus:border-blue-500"
                {...field}
                placeholder="Suffix if applicable"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  </div>
);

export default InviteLink;
