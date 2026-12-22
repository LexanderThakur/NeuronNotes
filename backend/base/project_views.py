from rest_framework.decorators import api_view,authentication_classes,permission_classes
from rest_framework.response import Response
from django.shortcuts import get_object_or_404,redirect

from .serializers import (
    UserSerializer,
    ProjectSerializer,
    ProjectCreateSerializer,
    FolderSerializer,
    FolderCreateSerializer,
    NoteSerializer,
    NoteCreateSerializer,

    FollowLinkSerializer,
    FollowLinkCreateSerializer,
    NoteMetaSerializer,

)
from .models import ( 
    Project,
    Folder,
    Note,
  
    FollowLink,
)
from rest_framework import status

from rest_framework.permissions import IsAuthenticated,AllowAny



def home(request):
    return redirect("https://neuron-rho.vercel.app/")


@api_view(["GET"])
@authentication_classes([])
@permission_classes([])
def health_check(request):
    return Response(
        {"status": "ok"},
        status=status.HTTP_200_OK,
    )



@api_view(["POST","GET"])
def projects(request):
    if request.method == "GET":
        qs = Project.objects.filter(is_public=True)\
            .exclude(followlink__user=request.user)\
            .exclude(owner=request.user)\
            .distinct()

        serializer = ProjectSerializer(qs, many=True)
        return Response({"message": serializer.data}, status=200)

    
    # give , name , des, is_public
    serializer= ProjectCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    serializer.save(owner = request.user)
    return Response({"message" : "successfully created"}, status =201)
















@api_view(["GET"])
def my_projects(request):
    qs = Project.objects.filter(owner=request.user)
    serializer = ProjectSerializer(qs,many=True)
    return Response({"message":serializer.data},status = 200)

@api_view(["GET","PATCH","DELETE"])
def project(request,project_id):
    if request.method == "GET":
        serializer= ProjectSerializer(Project.objects.get(id=project_id))
        return Response({"message":serializer.data})
    obj= Project.objects.get(id=project_id)
    if not obj:
        return Response({"message":"project does not exist"},status=404)

    if request.user!= obj.owner:
        return Response({"message":"unauthorized"},status=403)
    if request.method=="DELETE":
        
        if obj : obj.delete()
        return Response({"message":"success"},status=200)

    if request.method=="PATCH":
        serializer=ProjectCreateSerializer(obj,data=request.data,partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({"Message: Rename Success"} ,status=200)




@api_view(["POST","DELETE"])
def follow(request,project_id):
    if request.method == "POST":

        serializer=FollowLinkCreateSerializer(
            data= {"project":project_id},
            context={"request":request}
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({"message":"successfully followed"},status=201)
    
    FollowLink.objects.filter(user=request.user,project=project_id).delete()
    return Response({"message": "Unfollowed"},status=200)



@api_view(["GET"])
def followers(request,project_id):

    qs= FollowLink.objects.filter(project=project_id)
    serializer= FollowLinkSerializer(qs,many=True)
    return Response({"message":serializer.data},status=200)


@api_view(["GET"])
def following(request):
    qs = FollowLink.objects.filter(user=request.user)
    serializer= FollowLinkSerializer(qs,many=True)
    return Response({"message":serializer.data},status=200)


@api_view(["GET"])
def manage_project(request, project_id):
    project = get_object_or_404(Project, id=project_id)

    if project.owner != request.user and not project.is_public:
        return Response({"error": "Forbidden"}, status=403)


    data = {
        "project": ProjectSerializer(project).data,
        "folders": FolderSerializer(
            Folder.objects.filter(project=project),
            many=True
        ).data,
        "notes": NoteMetaSerializer(
                Note.objects.filter(project=project),
                many=True
                ).data,
    }

    return Response({"message": data})

from django.utils import timezone

@api_view(["GET"])
def number_of_projects(request):
    total = Project.objects.filter(
        owner=request.user
    ).count()

    this_month = Project.objects.filter(
        owner=request.user,
        created_at__month=timezone.now().month,
        created_at__year=timezone.now().year,
    ).count()

    return Response({
        "total": total,
        "this_month": this_month,
    })
@api_view(["GET"])
def number_of_following(request):
    return Response({"message":len(FollowLink.objects.filter(user=request.user))})


import math
@api_view(["GET"])
def paginated_explore(request):
    page = int(request.GET.get("page",1))
    page_size = 15 

    start = (page-1) * page_size
    end = start+page_size
    projects = Project.objects.filter(is_public=True)\
            .exclude(followlink__user=request.user)\
            .exclude(owner=request.user)\
            .distinct()
    total_count = projects.count()
    projects = projects[start:end]
    data = [
        {
            "id": p.id,
            "name": p.name,
            "description": p.description,
        }
        for p in projects
    ]
    return Response({
        "results": data,
        "total_count": total_count,
        "page": page,
        "total_pages": math.ceil(total_count / page_size),
    })